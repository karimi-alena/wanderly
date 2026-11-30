// "Delete account" and "Start over": wipe everything Rhea stored on this phone.
import type { Auth } from './auth';
import type { Profile } from './profile';
import { eraseAll } from './storage';

export async function eraseEverything(auth: Auth, profile: Profile, clearChat: () => void) {
  await eraseAll();
  await auth.forget();
  profile.reset();
  clearChat();
}
