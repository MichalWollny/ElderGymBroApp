// Canonical frontend profile vocabulary (kept in lockstep with backend/utils/profileUtils.js).
export const GENDERS = [
  { label: 'Male', value: 'male', mundane: true },
  { label: 'Female', value: 'female', mundane: true },
  { label: 'Eldritch', value: 'elder thing', mundane: false },
  { label: 'Blob', value: 'blob', mundane: false },
  { label: 'Other', value: 'other', mundane: false },
];

export const FITNESS_LEVELS = [
  { label: 'Beginner', value: 'beginner', perWeek: '3×', motto: 'Strengthening tributes' },
  { label: 'Intermediate', value: 'intermediate', perWeek: '4-5×', motto: 'A ritual of unleashing' },
  { label: 'Advanced', value: 'advanced', perWeek: '5-6×', motto: 'Echoes of my power in your veins!' },
];

export const WORKOUT_AIMS = [
  { label: 'Grow Your Muscles', value: 'Grow Your Muscles', subheading: '8 - 15 Reps' },
  { label: 'Build Your Stamina', value: 'Build Your Stamina', subheading: '15 - 20+ Reps' },
  { label: 'Maximize Your Strength', value: 'Maximize Your Strength', subheading: '4 - 10 Reps' },
  { label: 'Achieve Weight Loss', value: 'Achieve Weight Loss', subheading: '15 - 30+ Reps' },
];
