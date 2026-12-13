import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConsentFields } from '../components/ConsentFields';
import { LegalFooter } from '../components/LegalFooter';
import { useAuth } from '../contexts/AuthContext';
import { EMPTY_CONSENT, consentError, saveConsent } from '../lib/consent';

export default function Consent() {
  const { user, logout, acceptedConsent } = useAuth();
  const navigate = useNavigate();
  const [value, setValue] = useState(EMPTY_CONSENT);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = consentError(value);
    if (problem || !user) return setError(problem || 'Entre novamente.');
    setSaving(true);
    try {
      await saveConsent(user.uid, value);
      acceptedConsent();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      console.error(err);
      setError('Não foi possível registrar o aceite. Tente novamente.');
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 border-2 border-primary-container flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-primary text-center">Antes de continuar</h1>
        {error && <p role="alert" className="text-sm text-error text-center">{error}</p>}
        <ConsentFields value={value} onChange={setValue} />
        <button disabled={saving} className="bg-primary text-on-primary font-bold py-3 rounded-xl disabled:opacity-60">
          {saving ? 'Salvando...' : 'Aceitar e continuar'}
        </button>
        <button type="button" onClick={() => logout()} className="text-sm underline text-on-surface-variant">Sair sem aceitar</button>
      </form>
      <LegalFooter />
    </div>
  );
}
