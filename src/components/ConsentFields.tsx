import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ConsentInput, isMinor } from '../lib/consent';

const field = 'w-full bg-surface-container-highest border-2 border-surface-variant rounded-xl py-3 px-4 text-on-surface';

function Check({ on, toggle, children }: { on: boolean; toggle: () => void; children: ReactNode }) {
  return (
    <label className="flex gap-3 items-start text-sm text-on-surface text-left cursor-pointer">
      <input type="checkbox" checked={on} onChange={toggle} className="mt-1 w-4 h-4 shrink-0" />
      <span>{children}</span>
    </label>
  );
}

export function ConsentFields({ value, onChange }: { value: ConsentInput; onChange: (v: ConsentInput) => void }) {
  const set = (patch: Partial<ConsentInput>) => onChange({ ...value, ...patch });
  return (
    <div className="flex flex-col gap-3">
      <select aria-label="Idade de quem vai usar" value={value.ageGroup} className={field}
        onChange={(e) => set({ ageGroup: e.target.value as ConsentInput['ageGroup'], guardianOk: false })}>
        <option value="">Idade de quem vai usar</option>
        <option value="crianca">Menos de 12 anos</option>
        <option value="adolescente">De 12 a 17 anos</option>
        <option value="adulto">18 anos ou mais</option>
      </select>
      {isMinor(value) && (
        <div className="flex flex-col gap-3 rounded-xl border-2 border-primary-container p-3">
          <p className="text-sm font-bold text-primary text-left">Chame seu pai, mãe ou responsável para preencher esta parte.</p>
          <input className={field} placeholder="Nome do responsável" value={value.guardianName} onChange={(e) => set({ guardianName: e.target.value })} />
          <input className={field} type="email" placeholder="E-mail do responsável" value={value.guardianEmail} onChange={(e) => set({ guardianEmail: e.target.value })} />
          <Check on={value.guardianOk} toggle={() => set({ guardianOk: !value.guardianOk })}>
            Sou o responsável e autorizo o cadastro e o tratamento dos dados desta criança ou adolescente.
          </Check>
        </div>
      )}
      <Check on={value.terms} toggle={() => set({ terms: !value.terms })}>
        Li e aceito os <Link to="/termos" target="_blank" className="underline text-primary">Termos de Uso</Link> e a{' '}
        <Link to="/privacidade" target="_blank" className="underline text-primary">Política de Privacidade</Link>.
      </Check>
      <Check on={value.marketing} toggle={() => set({ marketing: !value.marketing })}>
        {isMinor(value) ? '(Opcional) O responsável quer receber novidades por e-mail.' : '(Opcional) Quero receber novidades por e-mail.'}
      </Check>
    </div>
  );
}
