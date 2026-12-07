import { getPostLoginRoute } from '../data/onboarding.js';

export const createHttpSessionAdapter = (apiFn) => ({
  getProfile: () => apiFn('/profile/me'),
  getWorkouts: () => apiFn('/hardcodedworkouts'),
  login: (credentials) => apiFn('/auth/login', { method: 'POST', body: credentials }),
  logout: () => apiFn('/auth/logout', { method: 'POST' }),
  updateProfile: (patch) => apiFn('/profile/me', { method: 'PATCH', body: patch }),
  uploadAvatar: (file) => {
    const body = new FormData();
    body.append('avatar', file);
    return apiFn('/profile/me/avatar', { method: 'PATCH', body });
  },
  selectWorkout: (workoutId) => apiFn('/me/workouttracking/setActiveWorkout', { method: 'PATCH', body: { workoutId } }),
  startWorkout: (workoutId) => apiFn('/me/workouttracking/addWorkoutProgress', { method: 'POST', body: { workoutId } }),
  recordExercise: (workoutId, payload) =>
    apiFn(`/me/workouttracking/addExerciseProgress/${workoutId}`, { method: 'POST', body: payload }),
});

// Deep login-session module: hides refresh coalescing, mutation ordering (no stale overwrites),
// workout catalogue loading, and ordered logout behind one small interface.
export const createSessionStore = (adapter) => {
  let state = {
    status: 'loading', // 'loading' | 'authenticated' | 'unauthenticated' | 'logged_out'
    userData: {},
    workouts: [],
  };
  let version = 0;
  let inFlightRefresh = null;
  let inFlightWorkouts = null;
  const listeners = new Set();

  const emit = (next) => {
    state = { ...state, ...next };
    for (const listener of listeners) listener();
  };

  const ensureWorkouts = async () => {
    if (state.workouts.length > 0) return state.workouts;
    if (!inFlightWorkouts) {
      inFlightWorkouts = adapter
        .getWorkouts()
        .then((list) => {
          if (state.status === 'authenticated') emit({ workouts: list });
          return list;
        })
        .catch(() => state.workouts)
        .finally(() => {
          inFlightWorkouts = null;
        });
    }
    return inFlightWorkouts;
  };

  const applyUser = (user) => {
    version += 1;
    emit({ status: 'authenticated', userData: user });
    return user;
  };

  const refreshSession = async () => {
    if (inFlightRefresh) return inFlightRefresh;
    const startVersion = version;

    inFlightRefresh = (async () => {
      try {
        const user = await adapter.getProfile();
        // Drop stale refresh results if a local mutation landed while /profile/me was in flight
        if (version !== startVersion) return state.userData;
        emit({ status: 'authenticated', userData: user });
        ensureWorkouts();
        return user;
      } catch (error) {
        if (version !== startVersion) return state.userData;
        // Only treat 401 (or initial unauthenticated boot) as signed out; ignore transient 5xx hiccups
        if (error?.status === 401 || state.status !== 'authenticated') {
          emit({ status: 'unauthenticated', userData: {}, workouts: [] });
          return null;
        }
        return state.userData;
      } finally {
        inFlightRefresh = null;
      }
    })();

    return inFlightRefresh;
  };

  const login = async (credentials) => {
    const res = await adapter.login(credentials);
    const user = res?.user ?? (await adapter.getProfile());
    applyUser(user);
    ensureWorkouts();
    return { user, nextRoute: getPostLoginRoute(user) };
  };

  const logout = async () => {
    await adapter.logout();
    version += 1;
    // Distinct 'logged_out' state lets PrivateRoute send the user to /login instead of /accessdenied
    emit({ status: 'logged_out', userData: {}, workouts: [] });
  };

  const updateProfile = async (patch) => {
    const res = await adapter.updateProfile(patch);
    return res?.user ? applyUser(res.user) : refreshSession();
  };

  const uploadAvatar = async (file) => {
    const res = await adapter.uploadAvatar(file);
    if (res?.user) return applyUser(res.user);
    version += 1;
    emit({ userData: { ...state.userData, avatar: res.avatar } });
    return state.userData;
  };

  const selectWorkout = async (workoutId) => {
    const previousUser = state.userData;
    const reqVersion = ++version;
    const prevSession = previousUser.workoutSession;
    const nextSession =
      prevSession && prevSession.activeWorkoutId === workoutId
        ? prevSession
        : { activeWorkoutId: workoutId, isCompleted: false, splitDay: null, exercises: [] };
    emit({ userData: { ...previousUser, activeWorkoutId: workoutId, workoutSession: nextSession } });
    try {
      const res = await adapter.selectWorkout(workoutId);
      // Ignore replies from superseded swipes so the last-sent pick always wins
      if (version !== reqVersion) return state.userData;
      if (res?.user) emit({ status: 'authenticated', userData: res.user });
      return state.userData;
    } catch (error) {
      if (version === reqVersion) emit({ userData: previousUser });
      throw error;
    }
  };

  const startWorkout = async (workoutId) => {
    const res = await adapter.startWorkout(workoutId);
    return res?.user ? applyUser(res.user) : state.userData;
  };

  const completeExercise = async (workoutId, payload) => {
    const res = await adapter.recordExercise(workoutId, { ...payload, skipped: false });
    const user = res?.user ? applyUser(res.user) : state.userData;
    return { karma: res?.karma ?? 0, user };
  };

  const skipExercise = async (workoutId, exerciseId) => {
    const res = await adapter.recordExercise(workoutId, { exerciseId, skipped: true });
    return res?.user ? applyUser(res.user) : state.userData;
  };

  return {
    getSnapshot: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    refreshSession,
    login,
    logout,
    updateProfile,
    uploadAvatar,
    selectWorkout,
    startWorkout,
    completeExercise,
    skipExercise,
  };
};
