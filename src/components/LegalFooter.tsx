import { Link } from 'react-router-dom';
import { COMPANY } from '../lib/legal';

const LINKS = [
  ['/termos', 'Termos de Uso'],
  ['/privacidade', 'Privacidade'],
  ['/reembolso', 'Reembolso'],
  ['/fornecedores', 'Fornecedores'],
  ['/denuncia', 'Denúncia e direitos autorais'],
];

export function LegalFooter({ className = '' }: { className?: string }) {
  return (
    <footer className={`text-center text-xs text-on-surface-variant px-4 py-4 space-y-2 ${className}`}>
      <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {LINKS.map(([to, label]) => (
          <Link key={to} to={to} className="underline hover:text-primary">{label}</Link>
        ))}
      </nav>
      <p>{COMPANY.name} · {COMPANY.city} · <a className="underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></p>
    </footer>
  );
}
