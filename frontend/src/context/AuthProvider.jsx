import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../utils/api';
import { createHttpSessionAdapter, createSessionStore } from './sessionStore';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// For public pages: send an already logged-in user straight to /home.
export const useRedirectIfLoggedIn = () => {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (isLoggedIn) navigate('/home', { replace: true });
  }, [isLoggedIn, navigate]);
};

export const AuthProvider = ({ children, adapter }) => {
  const [store] = useState(() => createSessionStore(adapter ?? createHttpSessionAdapter(api)));
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);

  useEffect(() => {
    store.refreshSession();
  }, [store]);

  const value = useMemo(
    () => ({
      status: snapshot.status,
      isLoggedIn: snapshot.status === 'authenticated',
      userData: snapshot.userData,
      workouts: snapshot.workouts,
      refreshSession: store.refreshSession,
      login: store.login,
      logout: store.logout,
      updateProfile: store.updateProfile,
      uploadAvatar: store.uploadAvatar,
      selectWorkout: store.selectWorkout,
      startWorkout: store.startWorkout,
      completeExercise: store.completeExercise,
      skipExercise: store.skipExercise,
    }),
    [snapshot, store],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
