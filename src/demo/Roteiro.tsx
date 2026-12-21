import React, { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DEMO_USERS } from './seed';
import { demoCurrentId, demoSwitchUser } from './fakeAuth';
import { Mascot } from '../components/Mascot';

const EX_ID = 'ex_ana_bruno';
const STEP_KEY = 'ml-roteiro-aberto';

type Ex = { status?: string; parentApproval?: string } | null;
const VISTO_KEY = 'ml-roteiro-vistos';
const vistos = (): number[] => { try { return JSON.parse(localStorage.getItem(VISTO_KEY) || '[]'); } catch { return []; } };
const visto = (i: number) => vistos().includes(i);

interface Passo { quem: string; rotulo: string; texto: string; rota: string; feito: (e: Ex, i: number) => boolean }

const PASSOS: Passo[] = [
  { quem: 'ana', rotulo: 'A aluna pede o livro', texto: 'Ana pediu emprestado um livro do Bruno. Como a família dela exige autorização, o pedido fica esperando.', rota: '#/chat',
    feito: (e, i) => !!e && (visto(i) || e.parentApproval !== 'waiting' || e.status !== 'pending') },
  { quem: 'resp', rotulo: 'A família autoriza', texto: 'No painel do responsável aparece o pedido da Ana. Toque em Autorizar (ou Recusar).', rota: '#/responsavel',
    feito: e => e?.parentApproval === 'approved' || e?.status === 'accepted' || e?.status === 'completed' },
  { quem: 'bruno', rotulo: 'O dono decide', texto: 'Só depois da autorização o Bruno pode aceitar. O livro passa a constar como emprestado.', rota: '#/chat',
    feito: e => e?.status === 'accepted' || e?.status === 'completed' },
  { quem: 'ana', rotulo: 'Combinam pelo chat', texto: 'A conversa usa só mensagens prontas: não há texto livre entre os alunos.', rota: '#/chat',
    feito: (e, i) => (e?.status === 'accepted' && visto(i)) || e?.status === 'completed' },
  { quem: 'bruno', rotulo: 'O livro volta', texto: 'Quando o livro volta, o Bruno confirma a devolução e o empréstimo é concluído.', rota: '#/chat',
    feito: e => e?.status === 'completed' },
  { quem: 'prof', rotulo: 'A professora acompanha', texto: 'No painel da turma: leitura de cada aluno, quem está parado e os livros sinalizados pelas famílias.', rota: '#/professor',
    feito: (_e, i) => visto(i) },
];

/** Roteiro guiado da demonstração: o empréstimo do começo ao fim, com o Leão Leitor. */
export default function Roteiro() {
  const me = demoCurrentId();
  const [ex, setEx] = useState<Ex>(null);
  const [aberto, setAberto] = useState(() => { try { const v = localStorage.getItem(STEP_KEY); return v === null ? window.innerWidth >= 768 : v !== '0'; } catch { return true; } });

  useEffect(() => onSnapshot(doc(db, 'exchanges', EX_ID), (s: any) => setEx(s.exists() ? s.data() : null), () => {}), []);

  const [, forca] = useState(0);
  const atual = PASSOS.findIndex((p, i) => !p.feito(ex, i));
  const idx = atual === -1 ? PASSOS.length - 1 : atual;
  const nome = (uid: string) => DEMO_USERS.find(u => u.uid === uid)?.displayName ?? uid;
  const toggle = () => { const v = !aberto; setAberto(v); try { localStorage.setItem(STEP_KEY, v ? '1' : '0'); } catch { /* sem storage */ } };
  const marcar = (i: number) => { try { localStorage.setItem(VISTO_KEY, JSON.stringify([...new Set([...vistos(), i])])); } catch { /* sem storage */ } forca(n => n + 1); };
  const ir = (p: Passo) => { marcar(PASSOS.indexOf(p)); demoSwitchUser(p.quem); window.location.hash = p.rota; window.location.reload(); };

  if (!aberto) {
    return (
      <button onClick={toggle} aria-label="Abrir o roteiro da demonstração"
        className="fixed right-2 bottom-[200px] md:bottom-3 z-[100] bg-[#1a1040]/95 border border-primary/40 rounded-full shadow-xl p-1.5 cursor-pointer">
        <Mascot size={44} />
      </button>
    );
  }
  const p = PASSOS[idx];
  return (
    <div className="fixed right-2 bottom-[200px] md:bottom-3 z-[100] w-[300px] max-w-[calc(100vw-16px)] bg-[#1a1040]/95 border border-primary/40 rounded-2xl shadow-xl p-3 text-white text-[12px] backdrop-blur">
      <div className="flex items-start gap-2">
        <Mascot size={52} />
        <div className="flex-1">
          <p className="font-bold text-[13px]">Roteiro: o empréstimo do começo ao fim</p>
          <p className="opacity-70">Passo {idx + 1} de {PASSOS.length}</p>
        </div>
        <button onClick={toggle} aria-label="Fechar o roteiro" className="opacity-70 hover:opacity-100 cursor-pointer text-base leading-none">×</button>
      </div>
      <ol className="flex gap-1 my-2" aria-label="Progresso">
        {PASSOS.map((q, i) => <li key={i} className={`h-1.5 flex-1 rounded-full ${q.feito(ex, i) ? 'bg-emerald-400' : i === idx ? 'bg-primary' : 'bg-white/20'}`} />)}
      </ol>
      <p className="font-bold">{p.rotulo}</p>
      <p className="opacity-90 mt-0.5">{p.texto}</p>
      <div className="flex gap-1.5 mt-2 flex-wrap">
        <button onClick={() => ir(p)} className="px-3 py-1 rounded-full font-bold bg-primary text-on-primary cursor-pointer">
          {me === p.quem ? `Abrir tela de ${nome(p.quem)}` : `Entrar como ${nome(p.quem)}`}
        </button>
        {(idx === 3 || idx === 5) && <button onClick={() => marcar(idx)} className="px-3 py-1 rounded-full font-bold bg-white/10 hover:bg-white/20 cursor-pointer">Próximo ›</button>}
        {atual === -1 && <span className="px-2 py-1 text-emerald-300">Empréstimo concluído ✓</span>}
      </div>
    </div>
  );
}
