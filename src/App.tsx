import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Info, ShieldCheck, AlertCircle } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { GlobalModals } from './components/Modals';
import { HomePage } from './pages/HomePage';

const WorkDetailPage = lazy(() =>
  import('./pages/WorkDetailPage').then((m) => ({ default: m.WorkDetailPage }))
);
const TopicDetailPage = lazy(() =>
  import('./pages/TopicDetailPage').then((m) => ({ default: m.TopicDetailPage }))
);
const ModerationPanel = lazy(() =>
  import('./pages/ModerationPanel').then((m) => ({ default: m.ModerationPanel }))
);
const WriteEssayPage = lazy(() =>
  import('./pages/WriteEssayPage').then((m) => ({ default: m.WriteEssayPage }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SeriesListPage = lazy(() =>
  import('./pages/SeriesListPage').then((m) => ({ default: m.SeriesListPage }))
);
const SeriesDetailPage = lazy(() =>
  import('./pages/SeriesDetailPage').then((m) => ({ default: m.SeriesDetailPage }))
);
const SystemLogsPage = lazy(() =>
  import('./pages/SystemLogsPage').then((m) => ({ default: m.SystemLogsPage }))
);
const ChatPage = lazy(() =>
  import('./pages/ChatPage').then((m) => ({ default: m.ChatPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);

const ToastBanner: React.FC = () => {
  const { toast } = useApp();
  if (!toast) return null;

  const isError = toast.variant === 'error' || toast.variant === 'warning';

  return (
    <div
      className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 sm:max-w-md rounded-xl border-2 px-4 sm:px-5 py-3.5 sm:py-4 shadow-2xl flex items-start gap-3 animate-fade-in ${
        isError
          ? 'bg-red-950 text-white border-red-500'
          : 'bg-ink text-parchment dark:bg-slateDark-elevated dark:text-slateDark-text border-parchment-deep dark:border-gold/50'
      }`}
    >
      {toast.variant === 'success' ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
      ) : isError ? (
        <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
      ) : (
        <Info className="w-5 h-5 text-gold-light shrink-0 mt-0.5" />
      )}
      <div className="space-y-1">
        <p className="font-serif font-bold text-base leading-snug">{toast.title}</p>
        {toast.description && (
          <p className="text-sm text-parchment/95 dark:text-slateDark-text leading-relaxed">
            {toast.description}
          </p>
        )}
      </div>
    </div>
  );
};

const Footer: React.FC = () => {
  const { settings } = useApp();
  return (
    <footer className="mt-16 border-t border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-card py-10 text-xs text-ink-muted dark:text-slateDark-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-burgundy dark:text-gold" />
            <span className="font-serif text-lg font-bold text-ink dark:text-slateDark-text">
              VERITAS &amp; LITTERAE
            </span>
          </div>
          <p className="leading-relaxed">
            Plataforma comunitária de ensaios longos e resenhas sobre literatura
            clássica, teologia cristã, educação liberal e contemplação artística.
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="font-serif font-bold text-sm text-ink dark:text-slateDark-text">
            Navegação Editorial &amp; RBAC
          </h4>
          <ul className="space-y-1.5">
            <li>
              <Link to="/" className="hover:text-burgundy dark:hover:text-gold">
                Caderno de Leituras &amp; Ensaios
              </Link>
            </li>
            <li>
              <Link to="/series" className="hover:text-burgundy dark:hover:text-gold">
                Séries &amp; Cadernos de Estudo
              </Link>
            </li>
            <li>
              <Link to="/escrever" className="hover:text-burgundy dark:hover:text-gold">
                Scriptorium — Escrever sobre um Livro
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-burgundy dark:hover:text-gold">
                Login, Cadastro &amp; Credenciais RBAC
              </Link>
            </li>
            <li>
              <Link
                to="/moderacao"
                className="hover:text-burgundy dark:hover:text-gold"
              >
                Painel de Moderação &amp; Gestão de Papéis
              </Link>
            </li>
            <li>
              <Link
                to="/termos"
                className="hover:text-burgundy dark:hover:text-gold font-semibold"
              >
                Termos, Definições &amp; Política de Moderação
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="font-serif font-bold text-sm text-ink dark:text-slateDark-text flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-forest dark:text-emerald-400" />
            <span>Transparência de Afiliados</span>
          </h4>
          <p className="leading-relaxed">{settings.default_affiliate_disclaimer}</p>
          <p className="font-mono text-[11px]">
            Amazon Associate ID: <strong>{settings.amazon_associate_tag}</strong>
          </p>
        </div>
      </div>
    </footer>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col overflow-x-hidden w-full">
          <Navbar />
          <div className="flex-1">
            <Suspense
              fallback={
                <div className="max-w-7xl mx-auto px-4 py-16 text-center text-xs text-ink-muted dark:text-slateDark-muted">
                  Carregando página...
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/perfil" element={<ProfilePage />} />
                <Route path="/perfil/:id" element={<ProfilePage />} />
                <Route path="/mensagens" element={<ChatPage />} />
                <Route path="/mensagens/:userId" element={<ChatPage />} />
                <Route path="/notificacoes" element={<NotificationsPage />} />
                <Route path="/escrever" element={<WriteEssayPage />} />
                <Route path="/series" element={<SeriesListPage />} />
                <Route path="/series/:slug" element={<SeriesDetailPage />} />
                <Route path="/series/:slug/:entrySlug" element={<SeriesDetailPage />} />
                <Route path="/obras/:slug" element={<WorkDetailPage />} />
                <Route path="/topicos/:slug" element={<TopicDetailPage />} />
                <Route path="/moderacao" element={<ModerationPanel />} />
                <Route path="/logs" element={<SystemLogsPage />} />
                <Route path="/termos" element={<TermsPage />} />
              </Routes>
            </Suspense>
          </div>
          <Footer />
          <GlobalModals />
          <ToastBanner />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
