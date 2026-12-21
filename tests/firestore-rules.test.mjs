// Testes do firestore.rules (duas contas + responsável). Rodar com o emulador:
//   npx firebase-tools emulators:exec --only firestore --project demo-ml "node --test tests/"
// Requer Java instalado e `npm i -D @firebase/rules-unit-testing`.
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, addDoc, collection, serverTimestamp, arrayUnion } from 'firebase/firestore';

let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-ml',
    firestore: { rules: fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
after(async () => { await env.cleanup(); });

const ts = () => serverTimestamp();
const as = (uid) => env.authenticatedContext(uid).firestore();

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/ana'), { displayName: 'Ana', avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=a', level: 1, xp: 0, stars: 0, createdAt: new Date() });
    await setDoc(doc(db, 'users/bruno'), { displayName: 'Bruno', level: 1, xp: 0, stars: 0, createdAt: new Date() });
    await setDoc(doc(db, 'guardians/resp'), { childIds: ['ana'] });
    await setDoc(doc(db, 'family/ana'), { guardianIds: ['resp'], childName: 'Ana', clubIds: [], requireApproval: true, pauseSharing: false, blockedCategories: [], blockedBookIds: [] });
    await setDoc(doc(db, 'books/b1'), { ownerId: 'bruno', title: 'Livro', status: 'available', category: 'Aventura' });
    await setDoc(doc(db, 'clubs/c1'), { name: 'Turma', ownerId: 'bruno', code: 'X', members: ['bruno'], memberDetails: [{ uid: 'bruno' }] });
    await setDoc(doc(db, 'exchanges/ex1'), { initiatorId: 'ana', receiverId: 'bruno', bookId: 'b1', status: 'pending', parentApproval: 'waiting', createdAt: new Date() });
  });
});

// ---- perfil ----
test('perfil: dono lê o próprio; outro aluno não lê', async () => {
  await assertSucceeds(getDoc(doc(as('ana'), 'users/ana')));
  await assertFails(getDoc(doc(as('bruno'), 'users/ana')));
});
test('perfil: aluno não grava xp/level/stars nem isSubscribed', async () => {
  await assertFails(updateDoc(doc(as('ana'), 'users/ana'), { xp: 999 }));
  await assertFails(updateDoc(doc(as('ana'), 'users/ana'), { level: 50, xp: 5000, stars: 99 }));
  await assertFails(updateDoc(doc(as('ana'), 'users/ana'), { isSubscribed: true }));
  await assertSucceeds(updateDoc(doc(as('ana'), 'users/ana'), { displayName: 'Ana L.' }));
});
test('perfil: "limpar meus dados" (volta ao inicial) continua permitido', async () => {
  await assertSucceeds(setDoc(doc(as('ana'), 'users/ana'), { xp: 0, level: 1, stars: 0, updatedAt: new Date() }, { merge: true }));
});
test('perfil: avatar só do DiceBear', async () => {
  await assertFails(updateDoc(doc(as('ana'), 'users/ana'), { avatarUrl: 'https://evil.example/x.png' }));
});

// ---- grupos ----
test('grupo: quem não é membro não lê, não edita e só entra acrescentando a si mesmo', async () => {
  await assertFails(getDoc(doc(as('ana'), 'clubs/c1')));
  await assertFails(updateDoc(doc(as('ana'), 'clubs/c1'), { name: 'Hackeado' }));
  await assertFails(updateDoc(doc(as('ana'), 'clubs/c1'), { code: 'NOVO' }));
  await assertSucceeds(updateDoc(doc(as('ana'), 'clubs/c1'), { members: arrayUnion('ana'), memberDetails: arrayUnion({ uid: 'ana' }) }));
});

// ---- empréstimo ----
test('empréstimo: pedido de quem exige autorização nasce "waiting"', async () => {
  const base = { initiatorId: 'ana', receiverId: 'bruno', bookId: 'b1', status: 'pending', createdAt: new Date() };
  await assertFails(setDoc(doc(as('ana'), 'exchanges/novo1'), { ...base, parentApproval: 'none' }));
  await assertSucceeds(setDoc(doc(as('ana'), 'exchanges/novo2'), { ...base, parentApproval: 'waiting' }));
});
test('empréstimo: dono não aceita enquanto a família não autorizou', async () => {
  await assertFails(updateDoc(doc(as('bruno'), 'exchanges/ex1'), { status: 'accepted', updatedAt: ts() }));
});
test('empréstimo: responsável autoriza o filho; responsável de outro não', async () => {
  await assertFails(updateDoc(doc(as('estranho'), 'exchanges/ex1'), { parentApproval: 'approved', updatedAt: ts() }));
  await assertSucceeds(updateDoc(doc(as('resp'), 'exchanges/ex1'), { parentApproval: 'approved', updatedAt: ts() }));
  await assertSucceeds(updateDoc(doc(as('bruno'), 'exchanges/ex1'), { status: 'accepted', updatedAt: ts() }));
});
test('empréstimo: criança não se autoriza sozinha', async () => {
  await assertFails(updateDoc(doc(as('ana'), 'exchanges/ex1'), { parentApproval: 'approved', updatedAt: ts() }));
});
test('troca: quem não participa não lê', async () => {
  await assertFails(getDoc(doc(as('estranho'), 'exchanges/ex1')));
  await assertSucceeds(getDoc(doc(as('bruno'), 'exchanges/ex1')));
  await assertSucceeds(getDoc(doc(as('resp'), 'exchanges/ex1')));
});

// ---- chat ----
test('chat: só mensagens prontas, só participantes', async () => {
  const msgs = (db) => collection(db, 'exchanges/ex1/messages');
  await assertSucceeds(addDoc(msgs(as('ana')), { senderId: 'ana', presetId: 'oi', createdAt: ts() }));
  await assertFails(addDoc(msgs(as('ana')), { senderId: 'ana', text: 'texto livre', createdAt: ts() }));
  await assertFails(addDoc(msgs(as('ana')), { senderId: 'ana', presetId: 'inventada', createdAt: ts() }));
  await assertFails(addDoc(msgs(as('estranho')), { senderId: 'estranho', presetId: 'oi', createdAt: ts() }));
});
