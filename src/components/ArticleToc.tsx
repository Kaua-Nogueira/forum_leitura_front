import React, { useMemo, useState } from 'react';
import { List, Printer, ChevronDown, ChevronUp } from 'lucide-react';

interface ArticleTocProps {
  content: string;
}

export const ArticleToc: React.FC<ArticleTocProps> = ({ content }) => {
  const [isOpen, setIsOpen] = useState(false);

  const headings = useMemo(() => {
    if (!content) return [];
    const blocks = content.split(/\n\n+/);
    const items: Array<{ id: string; text: string }> = [];
    blocks.forEach((block, index) => {
      const trimmed = block.trim();
      if (trimmed.startsWith('## ') || trimmed.startsWith('### ')) {
        const text = trimmed.replace(/^#{2,3}\s+/, '').replace(/\*\*/g, '').replace(/\*/g, '');
        const id = `sec-${index}-${text
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')}`;
        items.push({ id, text });
      }
    });
    return items;
  }, [content]);

  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-lg border border-parchment-deep/80 dark:border-slateDark-border bg-parchment-warm/60 dark:bg-slateDark-elevated/60 px-3.5 py-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {headings.length > 0 ? (
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy dark:text-gold hover:underline"
          >
            <List className="w-3.5 h-3.5" />
            <span>Sumário do Texto ({headings.length} seções)</span>
            {isOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        ) : (
          <span className="text-xs text-ink-muted dark:text-slateDark-muted font-medium">
            Modo Leitura Editorial
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-card text-xs font-semibold text-ink-secondary dark:text-slateDark-text hover:border-burgundy dark:hover:border-gold transition-colors"
        title="Imprimir ou salvar como PDF"
      >
        <Printer className="w-3.5 h-3.5 text-burgundy dark:text-gold" />
        <span>Imprimir / PDF</span>
      </button>

      {isOpen && headings.length > 0 && (
        <ol className="w-full pt-2 mt-1 border-t border-parchment-deep/60 dark:border-slateDark-border space-y-1 text-xs">
          {headings.map((h, i) => (
            <li key={h.id}>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById(h.id);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="text-left text-ink-secondary dark:text-slateDark-muted hover:text-burgundy dark:hover:text-gold font-medium transition-colors"
              >
                {i + 1}. {h.text}
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};
