// One-off idempotent migration for existing Atlas users:
// lowercases stored emails and replaces broken third-party default avatar URLs
// with local /avatars/*.avif paths.
// Run: node --env-file-if-exists=.env scripts/migrateUsers.js
import mongoose from 'mongoose';
import User from '../models/userSchema.js';
import { getDefaultAvatar, LEGACY_BROKEN_AVATARS } from '../utils/profileUtils.js';

mongoose.set('sanitizeFilter', true);
await mongoose.connect(process.env.mongoDBURI);

let updated = 0;
let skipped = 0;
for await (const user of User.find()) {
  let dirty = false;

  const cleanEmail = user.email?.trim().toLowerCase();
  if (cleanEmail && cleanEmail !== user.email) {
    user.email = cleanEmail;
    dirty = true;
  }

  if (!user.avatar || LEGACY_BROKEN_AVATARS.has(user.avatar)) {
    user.avatar = getDefaultAvatar(user.gender);
    dirty = true;
  }

  if (dirty) {
    try {
      await user.save();
      updated += 1;
    } catch (err) {
      skipped += 1;
      console.error(`Skipped user ${user._id} (${err.code ?? err.message})`);
    }
  }
}

console.log(`Migration complete. Updated ${updated} user(s), skipped ${skipped}.`);
await mongoose.disconnect();
