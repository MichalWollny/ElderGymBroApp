export const GENDERS = ['male', 'female', 'elder thing', 'blob', 'other'];

export const FITNESS_LEVELS = ['beginner', 'intermediate', 'advanced'];

export const WORKOUT_AIMS = [
  'Grow Your Muscles',
  'Build Your Stamina',
  'Maximize Your Strength',
  'Achieve Weight Loss',
];

// Accepted by the schema for pre-existing database records, though no longer offered in UI.
export const LEGACY_WORKOUT_AIMS = ['Cardio Crusade'];

export const DEFAULT_AVATARS = {
  male: '/avatars/male.avif',
  female: '/avatars/female.avif',
  'elder thing': '/avatars/horror.avif',
  blob: '/avatars/blob.avif',
  other: '/avatars/other.avif',
};

export const LEGACY_BROKEN_AVATARS = new Set([
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/B%26W_Portrait_of_H._P._Lovecraft.svg/512px-B%26W_Portrait_of_H._P._Lovecraft.svg.png',
  'https://i.seadn.io/gae/k01LjPxdfW0LhgSjNksj3KhPIbskLJb-B27latpNhb9fHEJqcoOlVX9RcRInKdQTWekaTF70-tGzxv_F_wACE-77Dlm1qSH4kayE-A?auto=format&dpr=1&w=1000',
  'https://i.pinimg.com/474x/6c/92/36/6c923664f3c5fa0715fa82627a2fa04e.jpg',
  'https://t3.ftcdn.net/jpg/05/59/68/54/360_F_559685420_ZyC3yn4khaJ6gptajKVUPAs1Bl8kUvEL.jpg',
  'https://e7.pngegg.com/pngimages/869/87/png-clipart-shoggoth-%E3%81%84%E3%82%89%E3%81%99%E3%81%A8%E3%82%84-illustrator-cthulhu-mythos-cthulhu-illustrator-fictional-character.png',
]);

export const getDefaultAvatar = (gender) => DEFAULT_AVATARS[gender] ?? DEFAULT_AVATARS.male;

export const resolveAvatar = (avatar, gender) =>
  !avatar || LEGACY_BROKEN_AVATARS.has(avatar) ? getDefaultAvatar(gender) : avatar;

export const isOnboardingComplete = (user) => Boolean(user?.gender && user?.fitnessLevel && user?.workoutAim);
