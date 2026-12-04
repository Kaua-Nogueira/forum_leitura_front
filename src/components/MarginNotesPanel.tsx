import React, { useMemo, useState } from 'react';
import { StickyNote, Plus, Trash2, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface MarginNotesPanelProps {
  targetType: 'WORK' | 'TOPIC' | 'SERIES_ENTRY';
  targetId: number;
}

export const MarginNotesPanel: React.FC<MarginNotesPanelProps> = ({
  targetType,
  targetId,
}) => {
  const { isAuthenticated, marginNotes, addMarginNote, deleteMarginNote } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [quoteExcerpt, setQuoteExcerpt] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const notes = useMemo(
    () =>
      marginNotes.filter(
        (n) => n.target_type === targetType && Number(n.target_id) === Number(targetId)
      ),
    [marginNotes, targetType, targetId]
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) return;
    setIsSaving(true);
    try {
      await addMarginNote({
        target_type: targetType,
        target_id: targetId,
        quote_excerpt: quoteExcerpt.trim() || undefined,
        note_body: noteBody.trim(),
      });
      setQuoteExcerpt('');
      setNoteBody('');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="no-print rounded-xl border border-parchment-deep dark:border-slateDark-border bg-parchment-warm/60 dark:bg-slateDark-card/80 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StickyNote className="w-4 h-4 text-burgundy dark:text-gold" />
          <h4 className="font-serif text-base font-bold text-ink dark:text-slateDark-text">
            Notas à Margem ({notes.length})
          </h4>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-parchment dark:bg-slateDark-elevated border border-parchment-deep dark:border-slateDark-border text-[10px] font-semibold text-ink-muted">
            <Lock className="w-2.5 h-2.5" />
            <span>Privado</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="text-xs font-semibold text-burgundy dark:text-gold hover:underline"
        >
          {isOpen ? 'Recolher' : notes.length > 0 ? 'Ver / Anotar' : '+ Nova Anotação'}
        </button>
      </div>

      {isOpen && (
        <div className="space-y-4 pt-2 border-t border-parchment-deep/70 dark:border-slateDark-border">
          {!isAuthenticated ? (
            <p className="text-xs text-ink-muted dark:text-slateDark-muted">
              Entre na sua conta para registrar anotações pessoais visíveis apenas para você.
            </p>
          ) : (
            <form onSubmit={handleAdd} className="space-y-2.5">
              <input
                type="text"
                value={quoteExcerpt}
                onChange={(e) => setQuoteExcerpt(e.target.value)}
                placeholder="Trecho ou referência (opcional)"
                className="w-full px-3 py-1.5 rounded-md border border-parchment-deep dark:border-slateDark-border bg-white dark:bg-slateDark-bg text-xs text-ink dark:text-slateDark-text"
              />
              <textarea
                rows={2}
                required
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Escreva sua anotação privada de estudo..."
                className="w-full px-3 py-2 rounded-md border border-parchment-deep dark:border-slateDark-border bg-white dark:bg-slateDark-bg text-xs sm:text-sm text-ink dark:text-slateDark-text"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving || !noteBody.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-burgundy hover:bg-burgundy-hover dark:bg-gold dark:text-slateDark-bg text-parchment text-xs font-semibold disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Salvando...' : 'Salvar Anotação'}</span>
                </button>
              </div>
            </form>
          )}

          {notes.length > 0 && (
            <div className="space-y-2">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="p-3 rounded-lg bg-parchment dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border space-y-1.5"
                >
                  {note.quote_excerpt && (
                    <p className="text-[11px] font-literary italic text-burgundy dark:text-gold border-l-2 border-burgundy/40 dark:border-gold/40 pl-2">
                      “{note.quote_excerpt}”
                    </p>
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs sm:text-sm text-ink dark:text-slateDark-text whitespace-pre-line leading-relaxed">
                      {note.note_body}
                    </p>
                    <button
                      type="button"
                      onClick={() => deleteMarginNote(note.id)}
                      className="p-1 text-ink-muted hover:text-red-600 shrink-0"
                      title="Excluir anotação"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
