import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';
import { ImageCropModal } from './ImageCropModal';

interface SeriesCoverPickerProps {
  value: string;
  onChange: (nextUrl: string) => void;
  label?: string;
}

export const SeriesCoverPicker: React.FC<SeriesCoverPickerProps> = ({
  value,
  onChange,
  label = 'Imagem de Capa da Série',
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCropSrc(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary dark:text-slateDark-muted">
        {label}
      </label>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md bg-burgundy hover:bg-burgundy-hover dark:bg-gold dark:hover:bg-gold-light text-parchment dark:text-slateDark-bg text-xs font-semibold transition-colors shrink-0"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Enviar Imagem</span>
        </button>

        <input
          type="text"
          value={value.startsWith('data:') ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            value.startsWith('data:')
              ? 'Imagem enviada do computador (ou cole um link https://...)'
              : 'Ou cole o link da imagem (https://...)'
          }
          className="flex-1 min-w-0 px-3 py-2 rounded-md border border-parchment-deep dark:border-slateDark-border bg-white dark:bg-slateDark-bg text-xs sm:text-sm text-ink dark:text-slateDark-text"
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            title="Remover capa"
            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-md border border-parchment-deep dark:border-slateDark-border text-xs text-ink-muted hover:text-red-600 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span className="sm:hidden">Remover</span>
          </button>
        )}
      </div>

      {value && (
        <div className="relative rounded-lg overflow-hidden border border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-elevated h-28 sm:h-32">
          <img
            src={value}
            alt="Pré-visualização da capa"
            className="w-full h-full object-cover"
          />
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-semibold">
            <ImageIcon className="w-3 h-3" />
            <span>{value.startsWith('data:') ? 'Imagem local' : 'Link externo'}</span>
          </span>
        </div>
      )}

      {cropSrc && (
        <ImageCropModal
          isOpen={true}
          mode="COVER"
          imageSrc={cropSrc}
          onClose={() => setCropSrc(null)}
          onApply={(croppedDataUrl) => {
            onChange(croppedDataUrl);
            setCropSrc(null);
          }}
          onPickAnotherFile={() => fileInputRef.current?.click()}
        />
      )}
    </div>
  );
};
