export const ONBOARDING_STEPS = [
  { path: '/startyourjourney', label: 'Start' },
  { path: '/setyourgrind', label: 'Grind?' },
  { path: '/whatsyourgoal', label: 'Goal?' },
  { path: '/gender', label: 'Being?' },
  { path: '/setup', label: 'Go!' },
];

export const getAdjacentSteps = (pathname) => {
  const index = ONBOARDING_STEPS.findIndex((step) => step.path === pathname);
  return {
    prev: index > 0 ? ONBOARDING_STEPS[index - 1].path : '/login',
    next: index >= 0 && index < ONBOARDING_STEPS.length - 1 ? ONBOARDING_STEPS[index + 1].path : '/home',
  };
};

export const isOnboardingComplete = (user) =>
  Boolean(user?.onboardingComplete ?? (user?.gender && user?.fitnessLevel && user?.workoutAim));

export const getPostLoginRoute = (user) => (isOnboardingComplete(user) ? '/home' : ONBOARDING_STEPS[0].path);
