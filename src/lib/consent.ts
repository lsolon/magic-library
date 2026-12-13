import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { LEGAL_VERSION } from './legal';

export type AgeGroup = 'crianca' | 'adolescente' | 'adulto';

export interface ConsentInput {
  ageGroup: AgeGroup | '';
  guardianName: string;
  guardianEmail: string;
  guardianOk: boolean;
  terms: boolean;
  marketing: boolean;
}

export const EMPTY_CONSENT: ConsentInput = {
  ageGroup: '', guardianName: '', guardianEmail: '', guardianOk: false, terms: false, marketing: false,
};

export const isMinor = (c: ConsentInput) => c.ageGroup === 'crianca' || c.ageGroup === 'adolescente';

/** Mensagem do que falta preencher, ou null se o aceite está completo. */
export function consentError(c: ConsentInput): string | null {
  if (!c.ageGroup) return 'Informe a idade de quem vai usar a conta.';
  if (isMinor(c)) {
    if (!c.guardianName.trim() || !/^\S+@\S+\.\S+$/.test(c.guardianEmail.trim())) return 'Informe o nome e o e-mail do responsável.';
    if (!c.guardianOk) return 'O responsável precisa autorizar.';
  }
  if (!c.terms) return 'É preciso aceitar os Termos de Uso e a Política de Privacidade.';
  return null;
}

// Cadastro novo: o aceite é preenchido antes de a conta existir e gravado logo depois.
const PENDING = 'ml_pending_consent';
export const holdConsent = (c: ConsentInput) => sessionStorage.setItem(PENDING, JSON.stringify(c));
export const dropHeldConsent = () => sessionStorage.removeItem(PENDING);

export const consentRef = (uid: string) => doc(db, 'consent_records', `${uid}_${LEGAL_VERSION}`);

export async function saveConsent(uid: string, c: ConsentInput) {
  await setDoc(consentRef(uid), {
    userId: uid,
    version: LEGAL_VERSION,
    ageGroup: c.ageGroup,
    guardianName: isMinor(c) ? c.guardianName.trim() : '',
    guardianEmail: isMinor(c) ? c.guardianEmail.trim() : '',
    marketing: c.marketing,
    acceptedAt: serverTimestamp(),
  });
  dropHeldConsent();
}

/** true se o usuário já aceitou a versão atual (gravando o aceite pendente, se houver). */
export async function ensureConsent(uid: string): Promise<boolean> {
  if ((await getDoc(consentRef(uid))).exists()) { dropHeldConsent(); return true; }
  const held = sessionStorage.getItem(PENDING);
  if (!held) return false;
  await saveConsent(uid, JSON.parse(held));
  return true;
}

export const setMarketing = (uid: string, marketing: boolean) =>
  updateDoc(consentRef(uid), { marketing, marketingUpdatedAt: serverTimestamp() });
