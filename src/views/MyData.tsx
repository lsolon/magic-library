import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDoc } from 'firebase/firestore';
import { LegalFooter } from '../components/LegalFooter';
import { useAuth } from '../contexts/AuthContext';
import { analyticsChoice, chooseAnalytics } from '../lib/analytics';
import { consentRef, setMarketing } from '../lib/consent';
import { exportMyData, deleteMyData } from '../lib/accountData';

const card = 'bg-surface-container-lowest rounded-2xl p-5 border-2 border-surface-variant space-y-3';

export default function MyData() {
  const { user, logout } = useAuth();
  const [marketing, setMarketingState] = useState(false);
  const [analytics, setAnalytics] = useState(analyticsChoice() === 'granted');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    getDoc(consentRef(user.uid)).then((s) => setMarketingState(!!(s.data() as any)?.marketing)).catch(() => {});
  }, [user]);

  if (!user) return null;

  const run = async (task: () => Promise<void>, failure: string) => {
    setBusy(true); setMessage('');
    try { await task(); } catch (err) { console.error(err); setMessage(failure); }
    setBusy(false);
  };

  const download = () => run(async () => {
    const data = await exportMyData(user.uid, user.email);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: 'meus-dados.json' }).click();
    URL.revokeObjectURL(url);
  }, 'Não foi possível baixar os dados. Tente novamente.');

  const remove = () => run(async () => {
    // O Firebase só apaga o login se a entrada for recente; confere antes de apagar qualquer coisa.
    const last = Date.parse((user as any).metadata?.lastSignInTime || '');
    if (last && Date.now() - last > 4 * 60 * 1000) {
      await logout();
      window.alert('Por segurança, entre de novo e, em seguida, exclua a conta em Meus dados.');
      return;
    }
    await deleteMyData(user.uid);
    await (user as any).delete();
    window.alert('Conta e dados excluídos.');
    window.location.assign(import.meta.env.BASE_URL);
  }, 'Não foi possível concluir a exclusão. Escreva para o contato de privacidade.');

  return (
    <div className="min-h-screen bg-background text-on-background">
      <main className="max-w-xl mx-auto px-5 py-8 space-y-4">
        <Link to="/profile" className="underline text-primary">← Voltar ao perfil</Link>
        <h1 className="text-3xl font-bold text-primary">Meus dados</h1>
        {message && <p role="alert" className="text-error">{message}</p>}

        <section className={card}>
          <h2 className="font-bold">Minhas escolhas</h2>
          <label className="flex gap-3 items-center">
            <input type="checkbox" checked={marketing} disabled={busy} onChange={(e) => {
              const on = e.target.checked;
              run(async () => { await setMarketing(user.uid, on); setMarketingState(on); }, 'Não foi possível salvar.');
            }} />
            Receber novidades por e-mail
          </label>
          <label className="flex gap-3 items-center">
            <input type="checkbox" checked={analytics} onChange={(e) => {
              setAnalytics(e.target.checked);
              chooseAnalytics(e.target.checked ? 'granted' : 'denied');
            }} />
            Permitir estatísticas de uso (Google Analytics)
          </label>
        </section>

        <section className={card}>
          <h2 className="font-bold">Baixar meus dados</h2>
          <button onClick={download} disabled={busy} className="bg-primary text-on-primary font-bold py-3 px-5 rounded-xl disabled:opacity-60">Baixar arquivo</button>
        </section>

        <section className={card}>
          <h2 className="font-bold text-error">Excluir minha conta</h2>
          <p className="text-sm">Apaga perfil, livros, leituras, empréstimos e os grupos que você criou. Não dá para desfazer. Digite EXCLUIR para confirmar.</p>
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-label="Digite EXCLUIR"
            className="w-full bg-surface-container-highest border-2 border-surface-variant rounded-xl py-2 px-3" />
          <button onClick={remove} disabled={busy || confirm !== 'EXCLUIR'} className="bg-error text-on-error font-bold py-3 px-5 rounded-xl disabled:opacity-40">Excluir conta e dados</button>
        </section>
      </main>
      <LegalFooter />
    </div>
  );
}
