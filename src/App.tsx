import React from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Dashboard from './views/Dashboard';
import BookDetail from './views/BookDetail';
import Clubs from './views/Clubs';
import Library from './views/Library';
import ExchangeChat from './views/ExchangeChat';
import Register from './views/Register';
import Profile from './views/Profile';
import Subscription from './views/Subscription';
import SubscriptionSuccess from './views/SubscriptionSuccess';
import AdminPanel from './views/AdminPanel';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AddBook from './views/AddBook';
import Landing from './views/Landing';
import SetupProfile from './views/SetupProfile';
import Maintenance from './views/Maintenance';
import Legal from './views/Legal';
import Consent from './views/Consent';
import MyData from './views/MyData';
import { CookieBanner } from './components/CookieBanner';
import { useIsTeacher, useIsGuardian } from './lib/useRole';

const GuardianPanel = React.lazy(() => import('./views/GuardianPanel'));
const TeacherPanel = __SCHOOL__ ? React.lazy(() => import('./views/TeacherPanel')) : null;

// Demonstração: HashRouter (funciona em pasta estática) e seletor de aluno.
const Router: any = __DEMO__ ? HashRouter : BrowserRouter;
const DemoSwitcher = __DEMO__ ? React.lazy(() => import('./demo/DemoSwitcher')) : null;
const Roteiro = __SCHOOL__ ? React.lazy(() => import('./demo/Roteiro')) : null;

// Escola (demonstração): a professora entra no painel; os alunos, na própria estante.
function SchoolHome() {
  const { user, loading } = useAuth();
  const { isTeacher, loading: roleLoading } = useIsTeacher();
  const { isGuardian, loading: guardianLoading } = useIsGuardian();
  if (loading || roleLoading || guardianLoading) return null;
  if (!user) return <Navigate to="/register" replace />;
  return <Navigate to={isTeacher ? '/professor' : isGuardian ? '/responsavel' : '/dashboard'} replace />;
}

// Mude para false para desativar o modo de manutenção
const MAINTENANCE_MODE = false;

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, needsProfileSetup, needsConsent, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="min-h-screen bg-[#fefccf] flex items-center justify-center font-headline-md text-primary">Carregando a Magia...</div>;
  }

  if (!user) {
    return <Navigate to="/register" replace />;
  }

  // Sem o aceite da versão atual, nada do app abre (as demonstrações não coletam dados).
  if (needsConsent && location.pathname !== '/consent') {
    return <Navigate to="/consent" replace />;
  }

  if (needsProfileSetup && !needsConsent && location.pathname !== '/setup-profile') {
    return <Navigate to="/setup-profile" replace />;
  }

  return children;
}

export default function App() {
  if (MAINTENANCE_MODE) {
    return <Maintenance />;
  }

  return (
    <AuthProvider>
      <Router basename={__DEMO__ ? undefined : import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={__SCHOOL__ ? <SchoolHome /> : __DEMO__ ? <Navigate to="/dashboard" replace /> : <Landing />} />
          {TeacherPanel && <Route path="/professor" element={<ProtectedRoute><React.Suspense fallback={null}><TeacherPanel /></React.Suspense></ProtectedRoute>} />}
          <Route path="/responsavel" element={<ProtectedRoute><React.Suspense fallback={null}><GuardianPanel /></React.Suspense></ProtectedRoute>} />
          <Route path="/register" element={<Register />} />
          <Route path="/termos" element={<Legal page="termos" />} />
          <Route path="/privacidade" element={<Legal page="privacidade" />} />
          <Route path="/reembolso" element={<Legal page="reembolso" />} />
          <Route path="/fornecedores" element={<Legal page="fornecedores" />} />
          <Route path="/denuncia" element={<Legal page="denuncia" />} />
          <Route path="/consent" element={<ProtectedRoute><Consent /></ProtectedRoute>} />
          <Route path="/meus-dados" element={<ProtectedRoute><MyData /></ProtectedRoute>} />
          <Route path="/setup-profile" element={<ProtectedRoute><SetupProfile /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/book/:id" element={<ProtectedRoute><BookDetail /></ProtectedRoute>} />
          <Route path="/clubs" element={<ProtectedRoute><Clubs /></ProtectedRoute>} />
          <Route path="/library" element={<ProtectedRoute><Library /></ProtectedRoute>} />
          <Route path="/add-book" element={<ProtectedRoute><AddBook /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><ExchangeChat /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
          <Route path="/subscription" element={<ProtectedRoute><Subscription /></ProtectedRoute>} />
          <Route path="/subscription-success" element={<ProtectedRoute><SubscriptionSuccess /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <CookieBanner />
      </Router>
      {DemoSwitcher && <React.Suspense fallback={null}><DemoSwitcher /></React.Suspense>}
      {Roteiro && <React.Suspense fallback={null}><Roteiro /></React.Suspense>}
    </AuthProvider>
  );
}