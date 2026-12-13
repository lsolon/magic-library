import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LegalFooter } from '../components/LegalFooter';
import { APP_NAME } from '../lib/brand';
import { COMPANY, LEGAL_VERSION } from '../lib/legal';

export type LegalPage = 'termos' | 'privacidade' | 'reembolso' | 'fornecedores' | 'denuncia';

const H = ({ children }: { children: ReactNode }) => <h2 className="text-xl font-bold text-primary pt-4">{children}</h2>;
const Mail = () => <a className="underline text-primary" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>;

const PAGES: Record<LegalPage, { title: string; body: ReactNode }> = {
  termos: {
    title: 'Termos de Uso',
    body: (<>
      <H>O que é</H>
      <p>O {APP_NAME} é um aplicativo da {COMPANY.name} para registrar leituras, acompanhar o progresso e emprestar livros dentro de grupos.</p>
      <H>Quem pode usar</H>
      <p>Menores de 18 anos só podem usar com autorização do pai, mãe ou responsável, que responde pela conta.</p>
      <H>Regras de convivência</H>
      <p>Não use nomes ofensivos, não se passe por outra pessoa e não cadastre conteúdo ilegal ou que viole direitos autorais. Contas que descumprirem podem ser suspensas.</p>
      <H>Empréstimos de livros</H>
      <p>O empréstimo é combinado entre as pessoas do grupo. A {COMPANY.name} não guarda, transporta nem garante a devolução dos livros. Encontros devem ser acompanhados por um responsável.</p>
      <H>Assinatura</H>
      <p>Há um período de teste de 30 dias. Os planos são pagos uma única vez por período (mensal ou anual), pelo Mercado Pago, sem renovação automática. Veja a política de <Link className="underline text-primary" to="/reembolso">reembolso</Link>.</p>
      <H>Disponibilidade</H>
      <p>Trabalhamos para manter o serviço no ar, mas não garantimos funcionamento sem interrupções ou erros.</p>
    </>),
  },
  privacidade: {
    title: 'Política de Privacidade',
    body: (<>
      <p>Seguimos a Lei Geral de Proteção de Dados (Lei 13.709/2018). Responsável: {COMPANY.name}, {COMPANY.city}. Contato de privacidade: <Mail />.</p>
      <H>Dados que tratamos</H>
      <ul className="list-disc pl-5 space-y-1">
        <li>Conta: e-mail, apelido, avatar ilustrado e faixa de idade.</li>
        <li>Menores de 18: nome e e-mail do responsável que autorizou.</li>
        <li>Uso: livros, progresso, notas de leitura, grupos, empréstimos e mensagens prontas do chat.</li>
        <li>Registro de acesso: data e hora, para segurança.</li>
        <li>Estatísticas do Google Analytics, somente se você aceitar.</li>
      </ul>
      <H>Para que usamos</H>
      <p>Para o aplicativo funcionar, proteger as contas, cumprir a lei e, com o seu consentimento, medir o uso e enviar novidades. Não vendemos dados, não os usamos para publicidade e não treinamos modelos de inteligência artificial com eles.</p>
      <H>Inteligência artificial</H>
      <p>Na busca de livros, o texto digitado é enviado ao Google Gemini para encontrar o título. Não digite dados pessoais na busca.</p>
      <H>Crianças e adolescentes</H>
      <p>O uso por menores depende da autorização do responsável, registrada no cadastro. O responsável pode pedir para ver, corrigir ou apagar os dados.</p>
      <H>Seus direitos</H>
      <p>Na tela <Link className="underline text-primary" to="/meus-dados">Meus dados</Link> você baixa e apaga os seus dados e muda suas escolhas. Para outros pedidos, escreva para <Mail />. Respondemos em até 15 dias. Você também pode reclamar à ANPD.</p>
      <H>Por quanto tempo guardamos</H>
      <p>Enquanto a conta existir. Ao excluir a conta, apagamos perfil, leituras, empréstimos e registros de acesso. Vínculos com responsável feitos pela escola ou pela equipe são removidos a pedido. O registro do aceite é mantido como prova de consentimento, e códigos de mensagens prontas já enviadas podem permanecer ligados a um identificador interno. Registros de pagamento ficam com o Mercado Pago pelo prazo legal.</p>
      <H>Incidentes</H>
      <p>Se houver um incidente de segurança com risco relevante, avisaremos os afetados e a ANPD nos prazos da lei.</p>
    </>),
  },
  reembolso: {
    title: 'Reembolso e cancelamento',
    body: (<>
      <H>Arrependimento em 7 dias</H>
      <p>Você pode desistir em até 7 dias depois do pagamento e receber o valor integral de volta, sem precisar explicar o motivo (art. 49 do Código de Defesa do Consumidor).</p>
      <H>Como pedir</H>
      <p>Escreva para <Mail /> com o e-mail da conta e a data do pagamento. O estorno é feito pelo Mercado Pago, no mesmo meio de pagamento.</p>
      <H>Renovação e cancelamento</H>
      <p>Não há cobrança automática: cada plano é pago uma vez e termina no fim do período. Para não continuar, basta não pagar de novo.</p>
    </>),
  },
  fornecedores: {
    title: 'Empresas que tratam dados',
    body: (<>
      <ul className="list-disc pl-5 space-y-2">
        <li><b>Google (Firebase):</b> login, senhas e banco de dados.</li>
        <li><b>Google (Gemini):</b> busca de livros com inteligência artificial.</li>
        <li><b>Google (Analytics):</b> estatísticas de uso, somente com o seu aceite.</li>
        <li><b>Google (Fonts e imagens):</b> fontes e imagens da interface; recebe o endereço IP ao carregar.</li>
        <li><b>DiceBear:</b> desenhos dos avatares; recebe o endereço IP e um código do avatar.</li>
        <li><b>Oracle Cloud:</b> servidor do aplicativo.</li>
        <li><b>Mercado Pago:</b> pagamentos.</li>
        <li><b>ImprovMX e Google (Gmail):</b> e-mails enviados ao contato.</li>
      </ul>
      <p>Alguns fornecedores guardam dados fora do Brasil.</p>
    </>),
  },
  denuncia: {
    title: 'Denúncia e direitos autorais',
    body: (<>
      <H>Denunciar conteúdo ou comportamento</H>
      <p>Escreva para <Mail /> com o assunto "Denúncia", dizendo o apelido, o grupo ou o livro e o que aconteceu. Casos que envolvam crianças têm prioridade. Em situação de risco, ligue 190 ou use o Disque 100.</p>
      <H>Direitos autorais</H>
      <p>Se uma imagem ou texto no aplicativo usa obra sua sem autorização, envie para <Mail /> com o assunto "Direitos autorais": sua identificação, a obra, onde ela aparece e a declaração de que você é o titular ou representante. Analisamos e, se for o caso, retiramos o conteúdo.</p>
    </>),
  },
};

export default function Legal({ page }: { page: LegalPage }) {
  const { title, body } = PAGES[page];
  return (
    <div className="min-h-screen bg-background text-on-background">
      <main className="max-w-2xl mx-auto px-6 py-8 space-y-3 leading-relaxed">
        <Link to="/" className="underline text-primary">← Voltar</Link>
        <h1 className="text-3xl font-bold text-primary">{title}</h1>
        <p className="text-sm text-on-surface-variant">Versão de {LEGAL_VERSION.split('-').reverse().join('/')}</p>
        {body}
      </main>
      <LegalFooter />
    </div>
  );
}
