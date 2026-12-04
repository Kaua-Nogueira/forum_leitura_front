import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  BookOpen,
  BookMarked,
  MessageSquareQuote,
  Users,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { works, series, topics, usersList } = useApp();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const approvedWorks = works.filter((w) => w.status === 'APPROVED');
    const approvedTopics = topics.filter((t) => t.status === 'APPROVED');
    const activeUsers = usersList.filter((u) => !u.is_banned);

    if (!q) {
      return {
        works: approvedWorks.slice(0, 4),
        series: series.slice(0, 3),
        topics: approvedTopics.slice(0, 3),
        users: activeUsers.slice(0, 3),
      };
    }

    return {
      works: approvedWorks
        .filter(
          (w) =>
            w.title.toLowerCase().includes(q) ||
            w.creator.toLowerCase().includes(q) ||
            (w.subtitle || '').toLowerCase().includes(q) ||
            (w.tags || []).some((t) => t.toLowerCase().includes(q))
        )
        .slice(0, 6),
      series: series
        .filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            (s.book_title || '').toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q)
        )
        .slice(0, 5),
      topics: approvedTopics
        .filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.excerpt.toLowerCase().includes(q) ||
            (t.tags || []).some((tag) => tag.toLowerCase().includes(q))
        )
        .slice(0, 5),
      users: activeUsers
        .filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            (u.username || '').toLowerCase().includes(q) ||
            (u.title_badge || '').toLowerCase().includes(q)
        )
        .slice(0, 5),
    };
  }, [query, works, series, topics, usersList]);

  if (!isOpen) return null;

  const totalCount =
    results.works.length +
    results.series.length +
    results.topics.length +
    results.users.length;

  const goTo = (url: string) => {
    onClose();
    navigate(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 pt-12 sm:pt-20 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-card shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-3.5 sm:p-4 border-b border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-elevated flex items-center gap-3">
          <Search className="w-4 h-4 text-burgundy dark:text-gold shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar resenhas, artigos, séries, tags ou membros..."
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-ink dark:text-slateDark-text placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-ink-muted hover:text-ink dark:hover:text-white"
            aria-label="Fechar busca"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-5">
          {totalCount === 0 ? (
            <div className="py-10 text-center space-y-1.5">
              <p className="font-serif text-base font-bold text-ink dark:text-slateDark-text">
                Nenhum resultado encontrado
              </p>
              <p className="text-xs text-ink-muted dark:text-slateDark-muted">
                Tente buscar por outro título, autor, tag ou nome de membro.
              </p>
            </div>
          ) : (
            <>
              {results.works.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold flex items-center gap-1.5 px-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Publicações &amp; Resenhas</span>
                  </h4>
                  <div className="space-y-1">
                    {results.works.map((w) => (
                      <button
                        key={`gs-w-${w.id}`}
                        type="button"
                        onClick={() => goTo(`/obras/${w.slug}`)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-parchment-warm dark:hover:bg-slateDark-elevated flex items-center justify-between gap-3 transition-colors group"
                      >
                        <div className="min-w-0">
                          <p className="font-serif font-bold text-sm text-ink dark:text-slateDark-text truncate group-hover:text-burgundy dark:group-hover:text-gold">
                            {w.title}
                          </p>
                          <p className="text-xs text-ink-muted dark:text-slateDark-muted truncate">
                            {w.creator} · {w.category?.name || 'Acervo'}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-burgundy dark:group-hover:text-gold shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.series.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold flex items-center gap-1.5 px-1">
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>Séries &amp; Cadernos</span>
                  </h4>
                  <div className="space-y-1">
                    {results.series.map((s) => (
                      <button
                        key={`gs-s-${s.id}`}
                        type="button"
                        onClick={() => goTo(`/series/${s.slug}`)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-parchment-warm dark:hover:bg-slateDark-elevated flex items-center justify-between gap-3 transition-colors group"
                      >
                        <div className="min-w-0">
                          <p className="font-serif font-bold text-sm text-ink dark:text-slateDark-text truncate group-hover:text-burgundy dark:group-hover:text-gold">
                            {s.title}
                          </p>
                          <p className="text-xs text-ink-muted dark:text-slateDark-muted truncate">
                            {s.cadence_label} · {(s.entries || []).length} notas
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-burgundy dark:group-hover:text-gold shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.topics.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold flex items-center gap-1.5 px-1">
                    <MessageSquareQuote className="w-3.5 h-3.5" />
                    <span>Discussões &amp; Colóquios</span>
                  </h4>
                  <div className="space-y-1">
                    {results.topics.map((t) => (
                      <button
                        key={`gs-t-${t.id}`}
                        type="button"
                        onClick={() => goTo(`/topicos/${t.slug}`)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-parchment-warm dark:hover:bg-slateDark-elevated flex items-center justify-between gap-3 transition-colors group"
                      >
                        <div className="min-w-0">
                          <p className="font-serif font-bold text-sm text-ink dark:text-slateDark-text truncate group-hover:text-burgundy dark:group-hover:text-gold">
                            {t.title}
                          </p>
                          <p className="text-xs text-ink-muted dark:text-slateDark-muted truncate">
                            por {t.author?.name || 'Membro'}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-burgundy dark:group-hover:text-gold shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.users.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold flex items-center gap-1.5 px-1">
                    <Users className="w-3.5 h-3.5" />
                    <span>Membros da Comunidade</span>
                  </h4>
                  <div className="space-y-1">
                    {results.users.map((u) => (
                      <button
                        key={`gs-u-${u.id}`}
                        type="button"
                        onClick={() => goTo(`/perfil/${u.id}`)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-parchment-warm dark:hover:bg-slateDark-elevated flex items-center justify-between gap-3 transition-colors group"
                      >
                        <div className="min-w-0">
                          <p className="font-serif font-bold text-sm text-ink dark:text-slateDark-text truncate group-hover:text-burgundy dark:group-hover:text-gold">
                            {u.name}
                          </p>
                          <p className="text-xs text-ink-muted dark:text-slateDark-muted truncate">
                            {u.title_badge || u.role}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-burgundy dark:group-hover:text-gold shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-4 py-2 border-t border-parchment-deep dark:border-slateDark-border bg-parchment-warm/70 dark:bg-slateDark-elevated/70 flex items-center justify-between text-[11px] text-ink-muted dark:text-slateDark-muted">
          <span>Pressione Esc para fechar</span>
          <span className="hidden sm:inline font-mono">Ctrl + K</span>
        </div>
      </div>
    </div>
  );
};
