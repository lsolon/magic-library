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


// ---- Tour para apresentar a demonstração (linear: Voltar / Próximo, sem precisar executar ações) ----
const TOUR_KEY = 'ml-tour-passo';
const MODO_KEY = 'ml-guia-modo';
interface PassoTour { quem?: string; rota?: string; rotulo: string; texto: string; olhe?: string[] }
const TOUR: PassoTour[] = [
  { rotulo: 'Biblioteca Mítica em poucos minutos',
    texto: 'Uma plataforma de leitura para a turma: a criança lê e registra, os livros circulam entre os colegas, a família acompanha e a professora enxerga a turma. Tudo aqui é fictício.',
    olhe: ['Toque em Começar. Eu levo você pelas telas.'] },
  { quem: 'ana', rota: '#/dashboard', rotulo: '1. A criança começa por aqui',
    texto: 'Cada aluno tem a missão do dia, o mapa da aventura, nível e pontos que crescem conforme lê.',
    olhe: ['Missão do dia', 'Mapa da aventura', 'Nível e XP'] },
  { quem: 'ana', rota: '#/library', rotulo: '2. Registrar a leitura',
    texto: 'Ao terminar um livro, a criança registra estrelas, um sentimento e uma frase só dela. A professora vê o ritmo, não o texto.',
    olhe: ['Estante com os livros lidos e em andamento'] },
  { quem: 'ana', rota: '#/clubs', rotulo: '3. A biblioteca da turma',
    texto: 'Livros terminados podem ser compartilhados. Um colega pede emprestado e o dono decide se empresta.',
    olhe: ['Livros dos colegas', 'Botão Pedir Emprestado'] },
  { quem: 'resp', rota: '#/responsavel', rotulo: '4. A família no controle',
    texto: 'O responsável autoriza ou recusa os pedidos do filho, filtra a biblioteca por idade e categoria, sinaliza ou bloqueia livros e pode pausar o compartilhamento.',
    olhe: ['Pedido aguardando autorização', 'Abas de controles'] },
  { quem: 'bruno', rota: '#/chat', rotulo: '5. Combinam sem texto livre',
    texto: 'A conversa entre os alunos usa só mensagens prontas, como "Posso pegar esse livro?". Nenhum aluno escreve texto livre para o outro.',
    olhe: ['Mensagens prontas no rodapé'] },
  { quem: 'prof', rota: '#/professor', rotulo: '6. A professora acompanha a turma',
    texto: 'Leitura de cada aluno, a meta coletiva da turma e quem está parado, que recebe um convite e não uma cobrança. Livros sinalizados pelas famílias chegam até ela.',
    olhe: ['Meta da turma', 'Cartão de cada aluno', 'Livros sinalizados'] },
  { rotulo: 'Segurança e próximo passo',
    texto: 'Sem conversa livre, sem foto, alunos por apelido, família decide. A proposta é um piloto de 30 dias com 1 turma e uma meta combinada com a escola.',
    olhe: ['Quer ver um empréstimo completo? Use a aba "Empréstimo ao vivo".'] },
];
const tourInicial = () => { try { const n = Number(localStorage.getItem(TOUR_KEY)); return Number.isInteger(n) && n >= 0 && n < TOUR.length ? n : 0; } catch { return 0; } };

/** Guia da demonstração (tour + empréstimo ao vivo): o empréstimo do começo ao fim, com o Leão Leitor. */
export default function Roteiro() {
  const me = demoCurrentId();
  const [ex, setEx] = useState<Ex>(null);
  const [aberto, setAberto] = useState(() => { try { const v = localStorage.getItem(STEP_KEY); return v === null ? window.innerWidth >= 768 : v !== '0'; } catch { return true; } });

  useEffect(() => onSnapshot(doc(db, 'exchanges', EX_ID), (s: any) => setEx(s.exists() ? s.data() : null), () => {}), []);

  const [, forca] = useState(0);
  const [modo, setModo] = useState<'tour' | 'emprestimo'>(() => { try { return localStorage.getItem(MODO_KEY) === 'emprestimo' ? 'emprestimo' : 'tour'; } catch { return 'tour'; } });
  const [tIdx, setTIdx] = useState(tourInicial);
  const trocarModo = (m: 'tour' | 'emprestimo') => { setModo(m); try { localStorage.setItem(MODO_KEY, m); } catch { /* sem storage */ } };
  const irTour = (i: number) => {
    const n = Math.max(0, Math.min(TOUR.length - 1, i));
    try { localStorage.setItem(TOUR_KEY, String(n)); } catch { /* sem storage */ }
    setTIdx(n);
    const t = TOUR[n];
    if (!t.rota) return;
    if (t.quem && t.quem !== demoCurrentId()) { demoSwitchUser(t.quem); window.location.hash = t.rota; window.location.reload(); }
    else window.location.hash = t.rota;
  };
  const atual = PASSOS.findIndex((p, i) => !p.feito(ex, i));
  const idx = atual === -1 ? PASSOS.length - 1 : atual;
  const nome = (uid: string) => DEMO_USERS.find(u => u.uid === uid)?.displayName ?? uid;
  const toggle = () => { const v = !aberto; setAberto(v); try { localStorage.setItem(STEP_KEY, v ? '1' : '0'); } catch { /* sem storage */ } };
  const marcar = (i: number) => { try { localStorage.setItem(VISTO_KEY, JSON.stringify([...new Set([...vistos(), i])])); } catch { /* sem storage */ } forca(n => n + 1); };
  const ir = (p: Passo) => { marcar(PASSOS.indexOf(p)); demoSwitchUser(p.quem); window.location.hash = p.rota; window.location.reload(); };

  if (!aberto) {
    return (
      <button onClick={toggle} aria-label="Abrir o guia da demonstração"
        className="fixed right-2 bottom-[200px] md:bottom-3 z-[100] bg-[#1a1040]/95 border border-primary/40 rounded-full shadow-xl p-1.5 cursor-pointer">
        <Mascot size={44} />
      </button>
    );
  }
  const p = PASSOS[idx];
  const t = TOUR[tIdx];
  const aba = (m: 'tour' | 'emprestimo', rotulo: string) => (
    <button onClick={() => trocarModo(m)} aria-pressed={modo === m}
      className={`flex-1 px-2 py-1 rounded-full font-bold cursor-pointer ${modo === m ? 'bg-primary text-on-primary' : 'bg-white/10 hover:bg-white/20'}`}>{rotulo}</button>
  );
  return (
    <div className="fixed right-2 bottom-[200px] md:bottom-3 z-[100] w-[300px] max-w-[calc(100vw-16px)] bg-[#1a1040]/95 border border-primary/40 rounded-2xl shadow-xl p-3 text-white text-[12px] backdrop-blur">
      <div className="flex items-start gap-2">
        <Mascot size={52} />
        <div className="flex-1">
          <p className="font-bold text-[13px]">{modo === 'tour' ? 'Tour da Biblioteca Mítica' : 'Roteiro: o empréstimo do começo ao fim'}</p>
          <p className="opacity-70">{modo === 'tour' ? `Tela ${tIdx + 1} de ${TOUR.length}` : `Passo ${idx + 1} de ${PASSOS.length}`}</p>
        </div>
        <button onClick={toggle} aria-label="Fechar o guia" className="opacity-70 hover:opacity-100 cursor-pointer text-base leading-none">×</button>
      </div>
      <div className="flex gap-1.5 mt-2">{aba('tour', 'Tour')}{aba('emprestimo', 'Empréstimo ao vivo')}</div>
      {modo === 'tour' ? (
        <>
          <ol className="flex gap-1 my-2" aria-label="Progresso do tour">
            {TOUR.map((_, i) => <li key={i} className={`h-1.5 flex-1 rounded-full ${i < tIdx ? 'bg-emerald-400' : i === tIdx ? 'bg-primary' : 'bg-white/20'}`} />)}
          </ol>
          <p className="font-bold text-[13px]">{t.rotulo}</p>
          <p className="opacity-90 mt-0.5">{t.texto}</p>
          {t.olhe && <ul className="mt-1.5 space-y-0.5 opacity-90">{t.olhe.map(o => <li key={o}>• {o}</li>)}</ul>}
          <div className="flex gap-1.5 mt-2.5">
            {tIdx > 0 && <button onClick={() => irTour(tIdx - 1)} className="px-3 py-1 rounded-full font-bold bg-white/10 hover:bg-white/20 cursor-pointer">‹ Voltar</button>}
            {tIdx < TOUR.length - 1
              ? <button onClick={() => irTour(tIdx + 1)} className="px-3 py-1 rounded-full font-bold bg-primary text-on-primary cursor-pointer">{tIdx === 0 ? 'Começar' : 'Próximo ›'}</button>
              : <button onClick={() => irTour(0)} className="px-3 py-1 rounded-full font-bold bg-primary text-on-primary cursor-pointer">Recomeçar</button>}
          </div>
        </>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}
