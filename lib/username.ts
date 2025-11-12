// lib/username.ts
import { db } from '@/lib/firebase';
import { doc, runTransaction, getDoc } from 'firebase/firestore';

export async function reserveUsername({
  uid,
  newUsername,
  oldUsername,
}: {
  uid: string;
  newUsername: string;
  oldUsername?: string;
}) {
  const username = newUsername.trim().toLowerCase();
  if (!username) throw new Error('Username required');

  const newRef = doc(db, 'usernames', username);
  const oldRef = oldUsername ? doc(db, 'usernames', oldUsername) : null;

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(newRef);
    if (snap.exists() && snap.data()?.uid !== uid) {
      throw new Error('This username is taken.');
    }
    tx.set(newRef, { uid });

    if (oldRef && oldUsername && oldUsername !== username) {
      const oldSnap = await tx.get(oldRef);
      if (oldSnap.exists() && oldSnap.data()?.uid === uid) {
        tx.delete(oldRef);
      }
    }
  });

  return username;
}
