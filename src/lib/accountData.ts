import { collection, query, where, getDocs, getDoc, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { clearAllUserData } from './dataUtils';
import { consentRef } from './consent';
import { usernameKey } from './usernames';

const byField = (name: string, field: string, op: any, value: string) =>
  getDocs(query(collection(db, name), where(field, op, value)));
const rows = (snap: any) => snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));

/** Junta tudo o que o usuário pode baixar. */
export async function exportMyData(uid: string, email: string | null) {
  const [profile, consent, books, shelf, logs, records, asked, received, clubs, access] = await Promise.all([
    getDoc(doc(db, 'users', uid)),
    getDoc(consentRef(uid)),
    byField('books', 'ownerId', '==', uid),
    byField('user_books', 'userId', '==', uid),
    byField('reading_logs', 'userId', '==', uid),
    byField('reading_records', 'userId', '==', uid),
    byField('exchanges', 'initiatorId', '==', uid),
    byField('exchanges', 'receiverId', '==', uid),
    byField('clubs', 'members', 'array-contains', uid),
    byField('access_logs', 'userId', '==', uid),
  ]);
  return {
    exportadoEm: new Date().toISOString(),
    email,
    perfil: profile.exists() ? profile.data() : null,
    aceite: consent.exists() ? consent.data() : null,
    livrosCadastrados: rows(books),
    estante: rows(shelf),
    registroDeLeitura: rows(logs),
    notas: rows(records),
    emprestimos: [...rows(asked), ...rows(received)],
    // Sem os dados dos outros participantes.
    grupos: rows(clubs).map((c: any) => ({ id: c.id, nome: c.name, dono: c.ownerId === uid })),
    acessos: rows(access),
  };
}

/** Apaga os dados do usuário. O login é removido por quem chama, depois. */
export async function deleteMyData(uid: string) {
  const profile = await getDoc(doc(db, 'users', uid));
  await clearAllUserData(uid);
  for (const club of (await byField('clubs', 'members', 'array-contains', uid)).docs) {
    const data: any = club.data();
    if (data.ownerId === uid) await deleteDoc(club.ref);
    else await updateDoc(club.ref, {
      members: data.members.filter((m: string) => m !== uid),
      memberDetails: (data.memberDetails || []).filter((m: any) => m.uid !== uid),
    });
  }
  for (const log of (await byField('access_logs', 'userId', '==', uid)).docs) await deleteDoc(log.ref);
  const name = profile.exists() ? (profile.data() as any).displayName : null;
  if (name) await deleteDoc(doc(db, 'usernames', usernameKey(name))).catch(() => {});
  await deleteDoc(doc(db, 'users', uid));
}
