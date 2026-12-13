import { useState } from 'react';
import { Link } from 'react-router-dom';
import { analyticsChoice, chooseAnalytics } from '../lib/analytics';

export function CookieBanner() {
  const [open, setOpen] = useState(() => !__DEMO__ && analyticsChoice() === null);
  if (!open) return null;
  const choose = (c: 'granted' | 'denied') => { chooseAnalytics(c); setOpen(false); };
  const button = 'flex-1 py-2 rounded-xl font-bold border-2 border-primary';
  return (
    <div role="dialog" aria-label="Cookies" className="fixed bottom-0 inset-x-0 z-[100] p-3">
      <div className="max-w-xl mx-auto bg-surface-container-highest text-on-surface rounded-2xl shadow-2xl p-4 space-y-3 text-sm">
        <p>Podemos usar o Google Analytics para saber como o app é usado? Nada é enviado sem o seu aceite. Se você é criança, peça a um adulto. <Link to="/privacidade" className="underline text-primary">Saiba mais</Link></p>
        <div className="flex gap-3">
          <button className={button} onClick={() => choose('denied')}>Recusar</button>
          <button className={button} onClick={() => choose('granted')}>Aceitar</button>
        </div>
      </div>
    </div>
  );
}
