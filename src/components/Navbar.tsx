import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  BookMarked,
  ShieldAlert,
  Sun,
  Moon,
  Feather,
  LogIn,
  LogOut,
  User as UserIcon,
  Menu,
  X,
  ClipboardList,
  MessageSquare,
  Bell,
  CheckCheck,
  UserPlus,
  ScrollText,
  Search,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GlobalSearchModal } from './GlobalSearchModal';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    isAuthenticated,
    permissions,
    logoutUser,
    isDark,
    toggleDark,
    moderationFlags,
    works,
    topics,
    unreadMessagesCount,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    isFollowingUser,
    toggleFollowUser,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close mobile drawer and dropdowns whenever route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsNotifOpen(false);
    setIsUserMenuOpen(false);
  }, [location.pathname]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    if (isNotifOpen || isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isNotifOpen, isUserMenuOpen]);

  const pendingFlagsCount =
    moderationFlags.filter((f) => f.status === 'PENDING').length +
    works.filter(
      (w) =>
        w.status === 'PENDING' &&
        !moderationFlags.some(
          (f) => f.status === 'PENDING' && f.target_type === 'WORK' && f.target_id === w.id
        )
    ).length +
    topics.filter(
      (t) =>
        t.status === 'PENDING' &&
        !moderationFlags.some(
          (f) => f.status === 'PENDING' && f.target_type === 'TOPIC' && f.target_id === t.id
        )
    ).length;

  const handleLogout = async () => {
    await logoutUser();
    setIsMobileMenuOpen(false);
    navigate('/login');
  };

  const firstName = (currentUser.name || 'Membro').trim().split(/\s+/)[0];

  return (
    <>
      <header className="w-full border-b border-parchment-deep dark:border-slateDark-border bg-parchment/95 dark:bg-slateDark-bg/95 backdrop-blur-md sticky top-0 z-40 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* Brand Identity */}
          <Link to="/" className="group flex items-center gap-2 shrink-0 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-burgundy dark:bg-slateDark-elevated border border-burgundy/20 dark:border-gold/40 flex items-center justify-center text-parchment dark:text-gold shadow-xs shrink-0 group-hover:scale-[1.02] transition-transform">
              <BookOpen className="w-4 h-4" />
            </div>
            <h1 className="font-serif text-base sm:text-lg xl:text-xl font-bold tracking-tight text-ink dark:text-slateDark-text whitespace-nowrap leading-none">
              VERITAS <span className="font-light text-burgundy dark:text-gold">&amp;</span> LITTERAE
            </h1>
          </Link>

          {/* Desktop Navigation & Actions */}
          <div className="hidden lg:flex items-center justify-end gap-3 ml-auto min-w-0">
            <nav className="flex items-center gap-1.5">
              <Link
                to="/"
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  location.pathname === '/'
                    ? 'bg-parchment-deep dark:bg-slateDark-elevated text-ink dark:text-white'
                    : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
                }`}
              >
                Leituras
              </Link>

              <Link
                to="/series"
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                  location.pathname.startsWith('/series')
                    ? 'bg-parchment-deep dark:bg-slateDark-elevated text-ink dark:text-white'
                    : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
                }`}
              >
                <BookMarked className="w-3.5 h-3.5 text-burgundy dark:text-gold shrink-0" />
                <span>Séries</span>
              </Link>

              {isAuthenticated && (
                <Link
                  to="/mensagens"
                  className={`relative px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                    location.pathname.startsWith('/mensagens')
                      ? 'bg-parchment-deep dark:bg-slateDark-elevated text-ink dark:text-white'
                      : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 text-burgundy dark:text-gold shrink-0" />
                  <span>Chat</span>
                  {unreadMessagesCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg leading-none">
                      {unreadMessagesCount}
                    </span>
                  )}
                </Link>
              )}

              <Link
                to="/termos"
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                  location.pathname.startsWith('/termos')
                    ? 'bg-parchment-deep dark:bg-slateDark-elevated text-ink dark:text-white'
                    : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
                }`}
              >
                <ScrollText className="w-3.5 h-3.5 text-burgundy dark:text-gold shrink-0" />
                <span>Termos</span>
              </Link>
            </nav>

            {/* Global Search Button (Ctrl+K) */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Pesquisar no site"
              title="Pesquisar obras, séries, debates e membros (Ctrl+K)"
              className="inline-flex items-center gap-1.5 p-2 xl:px-2.5 xl:py-1.5 rounded-md border border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-card text-ink-secondary dark:text-slateDark-text hover:border-burgundy/40 text-xs font-medium transition-colors shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-burgundy dark:text-gold" />
              <span className="hidden 2xl:inline">Buscar</span>
            </button>

            {/* Primary Button: Write about a Book */}
            <Link
              to="/escrever"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 bg-burgundy hover:bg-burgundy-hover dark:bg-gold dark:hover:bg-gold-light text-parchment dark:text-slateDark-bg transition-all shadow-xs"
            >
              <Feather className="w-3.5 h-3.5 shrink-0" />
              <span>Escrever</span>
            </Link>

            {/* User Session / Login + Bell Notifications */}
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 pl-2 border-l border-parchment-deep dark:border-slateDark-border shrink-0">
                {/* Notification Bell Popover */}
                <div ref={notifRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !isNotifOpen;
                      setIsNotifOpen(next);
                      if (next && unreadNotificationsCount > 0) {
                        markAllNotificationsRead();
                      }
                    }}
                    aria-label="Notificações"
                    title="Notificações e atividades recentes"
                    className={`relative p-1.5 rounded-md border transition-colors ${
                      isNotifOpen || location.pathname === '/notificacoes'
                        ? 'bg-burgundy/15 dark:bg-gold/20 text-burgundy dark:text-gold border-burgundy/30 dark:border-gold/40'
                        : 'bg-parchment-warm dark:bg-slateDark-card border-parchment-deep dark:border-slateDark-border text-ink-secondary dark:text-slateDark-text hover:border-burgundy/40'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    {unreadNotificationsCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg text-[10px] font-bold flex items-center justify-center leading-none">
                        {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                      </span>
                    )}
                  </button>

                  {isNotifOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-card shadow-2xl z-50 overflow-hidden animate-fade-in">
                      <div className="px-4 py-3 border-b border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-elevated flex items-center justify-between gap-2">
                        <span className="font-serif font-bold text-sm text-ink dark:text-slateDark-text flex items-center gap-1.5">
                          <Bell className="w-4 h-4 text-burgundy dark:text-gold" />
                          <span>Notificações</span>
                          {unreadNotificationsCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg text-[10px] font-bold">
                              {unreadNotificationsCount}
                            </span>
                          )}
                        </span>
                        {unreadNotificationsCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-burgundy dark:text-gold hover:underline"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            <span>Marcar lidas</span>
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-parchment-deep/60 dark:divide-slateDark-border/60">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-xs text-ink-muted dark:text-slateDark-muted">
                            Nenhuma notificação recente.
                          </div>
                        ) : (
                          notifications.slice(0, 6).map((n) => {
                            const canFollowBack =
                              n.type === 'FOLLOW' &&
                              Boolean(n.actor_id) &&
                              !isFollowingUser(n.actor_id!);
                            return (
                              <div
                                key={n.id}
                                className={`p-3 flex items-start gap-2.5 transition-colors hover:bg-parchment-warm/80 dark:hover:bg-slateDark-elevated/60 ${
                                  !n.read_at ? 'bg-burgundy/[0.05] dark:bg-gold/[0.06]' : ''
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (!n.read_at) await markNotificationRead(n.id);
                                    setIsNotifOpen(false);
                                    if (n.action_url) navigate(n.action_url);
                                  }}
                                  className="flex-1 min-w-0 text-left space-y-0.5"
                                >
                                  <div className="flex items-center gap-1.5">
                                    {!n.read_at && (
                                      <span className="w-2 h-2 rounded-full bg-burgundy dark:bg-gold shrink-0" />
                                    )}
                                    <p className="font-serif font-bold text-xs text-ink dark:text-slateDark-text line-clamp-1">
                                      {n.title}
                                    </p>
                                  </div>
                                  {n.body && (
                                    <p className="text-[11px] text-ink-secondary dark:text-slateDark-muted line-clamp-2">
                                      {n.body}
                                    </p>
                                  )}
                                </button>
                                {canFollowBack && (
                                  <button
                                    type="button"
                                    onClick={() => toggleFollowUser(n.actor_id!)}
                                    className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg text-[10px] font-bold"
                                  >
                                    <UserPlus className="w-3 h-3" />
                                    <span>Seguir</span>
                                  </button>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>

                      <Link
                        to="/notificacoes"
                        onClick={() => setIsNotifOpen(false)}
                        className="block px-4 py-2.5 text-center text-xs font-bold text-burgundy dark:text-gold bg-parchment-warm dark:bg-slateDark-elevated border-t border-parchment-deep dark:border-slateDark-border hover:underline"
                      >
                        Ver todas as notificações →
                      </Link>
                    </div>
                  )}
                </div>

                <div ref={userMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen((prev) => !prev)}
                    title={`Conta: ${currentUser.name} (${currentUser.role})`}
                    className={`relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors ${
                      isUserMenuOpen ||
                      location.pathname.startsWith('/perfil') ||
                      location.pathname === '/moderacao' ||
                      location.pathname === '/logs'
                        ? 'bg-burgundy/15 dark:bg-gold/20 text-burgundy dark:text-gold border-burgundy/30 dark:border-gold/40'
                        : 'bg-parchment-warm dark:bg-slateDark-card border-parchment-deep dark:border-slateDark-border text-ink dark:text-slateDark-text hover:border-burgundy/40'
                    }`}
                  >
                    {currentUser.avatar_url ? (
                      <img
                        src={currentUser.avatar_url}
                        alt={firstName}
                        className="w-5 h-5 rounded-full object-cover border border-burgundy/30 dark:border-gold/40 shrink-0"
                      />
                    ) : (
                      <span className="w-5 h-5 rounded-full bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg font-serif font-bold text-[11px] flex items-center justify-center shrink-0">
                        {firstName.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="max-w-[84px] truncate">{firstName}</span>
                    {permissions.can_moderate_queue && pendingFlagsCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg leading-tight">
                        {pendingFlagsCount}
                      </span>
                    )}
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-60 rounded-xl border border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-card shadow-2xl z-50 overflow-hidden animate-fade-in py-1.5 text-xs">
                      <div className="px-3.5 py-2 border-b border-parchment-deep/70 dark:border-slateDark-border">
                        <p className="font-serif font-bold text-sm text-ink dark:text-slateDark-text truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-[11px] text-burgundy dark:text-gold font-semibold uppercase tracking-wider">
                          {currentUser.role}
                        </p>
                      </div>

                      <Link
                        to="/perfil"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-ink dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-elevated font-semibold"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-burgundy dark:text-gold" />
                        <span>Meu Perfil &amp; Lista de Leitura</span>
                      </Link>

                      {permissions.can_moderate_queue && (
                        <>
                          <Link
                            to="/moderacao"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center justify-between gap-2 px-3.5 py-2 text-ink dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-elevated font-semibold"
                          >
                            <span className="flex items-center gap-2.5">
                              <ShieldAlert className="w-3.5 h-3.5 text-burgundy dark:text-gold" />
                              <span>Moderação</span>
                            </span>
                            {pendingFlagsCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg">
                                {pendingFlagsCount}
                              </span>
                            )}
                          </Link>

                          <Link
                            to="/logs"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3.5 py-2 text-ink dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-elevated font-semibold"
                          >
                            <ClipboardList className="w-3.5 h-3.5 text-burgundy dark:text-gold" />
                            <span>Logs &amp; Auditoria</span>
                          </Link>
                        </>
                      )}

                      <div className="my-1 border-t border-parchment-deep/70 dark:border-slateDark-border" />

                      <button
                        type="button"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-red-700 dark:text-red-400 hover:bg-red-500/10 font-semibold"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sair da Conta</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-card text-xs font-semibold whitespace-nowrap shrink-0 text-ink dark:text-slateDark-text hover:border-burgundy transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 text-burgundy dark:text-gold shrink-0" />
                <span>Entrar</span>
              </Link>
            )}

            {/* Theme Switcher */}
            <button
              onClick={toggleDark}
              aria-label="Alternar tema"
              title={isDark ? 'Mudar para Modo Papel Claro' : 'Mudar para Modo Ardósia Noturno'}
              className="p-1.5 rounded-md border border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-card text-ink-secondary dark:text-gold hover:border-burgundy/40 shrink-0 transition-colors"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Mobile/Tablet Right Controls: Search + Bell + Theme + Hamburger Button */}
          <div className="flex lg:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Pesquisar"
              className="p-2 rounded-md border border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-card text-ink-secondary dark:text-gold hover:border-burgundy/40 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
            {isAuthenticated && (
              <Link
                to="/notificacoes"
                aria-label="Notificações"
                className="relative p-2 rounded-md border border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-card text-ink-secondary dark:text-gold hover:border-burgundy/40 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg text-[10px] font-bold flex items-center justify-center leading-none">
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={toggleDark}
              aria-label="Alternar tema"
              className="p-2 rounded-md border border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-card text-ink-secondary dark:text-gold hover:border-burgundy/40 transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Abrir menu de navegação"
              className="relative p-2 rounded-md border border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-card text-ink dark:text-slateDark-text hover:border-burgundy/40 transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-burgundy dark:text-gold" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
              {pendingFlagsCount > 0 && !isMobileMenuOpen && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-burgundy dark:bg-gold ring-2 ring-parchment dark:ring-slateDark-bg" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile/Tablet Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-bg px-4 py-4 space-y-4 shadow-2xl animate-fade-in">
          {/* User Profile Card (if authenticated) */}
          {isAuthenticated ? (
            <div className="p-3.5 rounded-lg bg-parchment-warm dark:bg-slateDark-card border border-parchment-deep dark:border-slateDark-border flex items-center justify-between gap-3">
              <Link
                to="/perfil"
                className="flex items-center gap-2.5 min-w-0 flex-1 hover:opacity-90"
              >
                {currentUser.avatar_url ? (
                  <img
                    src={currentUser.avatar_url}
                    alt={currentUser.name}
                    className="w-9 h-9 rounded-full object-cover border border-burgundy/30 dark:border-gold/40 shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg font-serif font-bold text-sm flex items-center justify-center shrink-0">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-serif font-bold text-sm text-ink dark:text-slateDark-text truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-xs font-semibold text-burgundy dark:text-gold truncate">
                    {currentUser.role === 'ADMIN'
                      ? 'Administrador'
                      : currentUser.role === 'MODERATOR'
                      ? 'Moderador'
                      : currentUser.role === 'COLUMNIST'
                      ? 'Colunista • Séries'
                      : 'Membro da Cátedra'}
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-elevated text-xs font-semibold text-ink-muted hover:text-burgundy dark:hover:text-red-400 transition-colors"
                title="Sair"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-parchment-warm dark:bg-slateDark-card border border-parchment-deep dark:border-slateDark-border text-sm font-semibold text-ink dark:text-slateDark-text hover:border-burgundy transition-colors"
            >
              <LogIn className="w-4 h-4 text-burgundy dark:text-gold" />
              <span>Entrar ou Criar Conta</span>
            </Link>
          )}

          {/* Primary Action Button */}
          <Link
            to="/escrever"
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-burgundy hover:bg-burgundy-hover dark:bg-gold dark:hover:bg-gold-light text-parchment dark:text-slateDark-bg text-sm font-semibold tracking-wide transition-all shadow-md"
          >
            <Feather className="w-4 h-4" />
            <span>Escrever no Scriptorium</span>
          </Link>

          {/* Navigation Links List */}
          <nav className="space-y-1 pt-1 border-t border-parchment-deep/60 dark:border-slateDark-border/60">
            <Link
              to="/"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                location.pathname === '/'
                  ? 'bg-parchment-deep dark:bg-slateDark-elevated text-ink dark:text-white'
                  : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
              }`}
            >
              <BookOpen className="w-4 h-4 text-burgundy dark:text-gold" />
              <span>Leituras &amp; Ensaios</span>
            </Link>

            <Link
              to="/series"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                location.pathname.startsWith('/series')
                  ? 'bg-parchment-deep dark:bg-slateDark-elevated text-ink dark:text-white'
                  : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
              }`}
            >
              <BookMarked className="w-4 h-4 text-burgundy dark:text-gold" />
              <span>Séries &amp; Cadernos</span>
            </Link>

            <Link
              to="/termos"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                location.pathname.startsWith('/termos')
                  ? 'bg-parchment-deep dark:bg-slateDark-elevated text-ink dark:text-white'
                  : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
              }`}
            >
              <ScrollText className="w-4 h-4 text-burgundy dark:text-gold" />
              <span>Termos, Definições &amp; Moderação</span>
            </Link>

            {isAuthenticated && (
              <>
                <Link
                  to="/mensagens"
                  className={`flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                    location.pathname.startsWith('/mensagens')
                      ? 'bg-parchment-deep dark:bg-slateDark-elevated text-ink dark:text-white'
                      : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-4 h-4 text-burgundy dark:text-gold" />
                    <span>Chat Privado &amp; Pessoas</span>
                  </div>
                  {unreadMessagesCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg">
                      {unreadMessagesCount} novas
                    </span>
                  )}
                </Link>

                <Link
                  to="/notificacoes"
                  className={`flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                    location.pathname.startsWith('/notificacoes')
                      ? 'bg-parchment-deep dark:bg-slateDark-elevated text-ink dark:text-white'
                      : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Bell className="w-4 h-4 text-burgundy dark:text-gold" />
                    <span>Notificações</span>
                  </div>
                  {unreadNotificationsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg">
                      {unreadNotificationsCount} novas
                    </span>
                  )}
                </Link>

                <Link
                  to="/perfil"
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                    location.pathname.startsWith('/perfil')
                      ? 'bg-parchment-deep dark:bg-slateDark-elevated text-ink dark:text-white'
                      : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
                  }`}
                >
                  <UserIcon className="w-4 h-4 text-burgundy dark:text-gold" />
                  <span>Meu Perfil de Autor</span>
                </Link>
              </>
            )}

            {isAuthenticated && permissions.can_moderate_queue && (
              <>
                <Link
                  to="/moderacao"
                  className={`flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                    location.pathname === '/moderacao'
                      ? 'bg-burgundy/15 dark:bg-gold/20 text-burgundy dark:text-gold border border-burgundy/30 dark:border-gold/40'
                      : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ShieldAlert className="w-4 h-4 text-burgundy dark:text-gold" />
                    <span>Conselho de Moderação</span>
                  </div>
                  {pendingFlagsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg">
                      {pendingFlagsCount} pendentes
                    </span>
                  )}
                </Link>

                <Link
                  to="/logs"
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                    location.pathname === '/logs'
                      ? 'bg-burgundy/15 dark:bg-gold/20 text-burgundy dark:text-gold border border-burgundy/30 dark:border-gold/40'
                      : 'text-ink-secondary dark:text-slateDark-text hover:bg-parchment-warm dark:hover:bg-slateDark-card'
                  }`}
                >
                  <ClipboardList className="w-4 h-4 text-burgundy dark:text-gold" />
                  <span>Central de Logs &amp; Auditoria</span>
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
    <GlobalSearchModal
      isOpen={isSearchOpen}
      onClose={() => setIsSearchOpen(false)}
    />
  </>
  );
};
