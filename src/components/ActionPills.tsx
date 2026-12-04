import React, { useState } from 'react';
import { Bookmark, Check, Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BookmarkButton: React.FC<{
  targetType: 'WORK' | 'TOPIC' | 'SERIES';
  targetId: number;
  compact?: boolean;
}> = ({ targetType, targetId, compact = false }) => {
  const { isBookmarked, toggleBookmark } = useApp();
  const saved = isBookmarked(targetType, targetId);

  return (
    <button
      type="button"
      onClick={() => toggleBookmark(targetType, targetId)}
      title={saved ? 'Remover da Lista de Leitura' : 'Salvar na Lista de Leitura'}
      className={`inline-flex items-center gap-1.5 rounded-md border text-xs font-semibold transition-colors ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-1.5'
      } ${
        saved
          ? 'bg-burgundy/15 text-burgundy border-burgundy/40 dark:bg-gold/20 dark:text-gold dark:border-gold/40'
          : 'bg-parchment-warm dark:bg-slateDark-elevated text-ink-secondary dark:text-slateDark-muted border-parchment-deep dark:border-slateDark-border hover:border-burgundy/50 dark:hover:border-gold/50'
      }`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
      {!compact && <span>{saved ? 'Salvo' : 'Salvar'}</span>}
    </button>
  );
};

export const CopyShareLinkButton: React.FC<{
  path?: string;
  label?: string;
}> = ({ path, label = 'Copiar link' }) => {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const url = path
      ? `${window.location.origin}${path}`
      : window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast('Link copiado!', 'Agora você pode compartilhar onde preferir.', 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Não foi possível copiar', url, 'info');
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copiar link para compartilhar"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-elevated text-xs font-semibold text-ink-secondary dark:text-slateDark-muted hover:border-burgundy/50 dark:hover:border-gold/50 transition-colors"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-forest dark:text-emerald-400" />
      ) : (
        <Share2 className="w-3.5 h-3.5" />
      )}
      <span>{copied ? 'Copiado!' : label}</span>
    </button>
  );
};
