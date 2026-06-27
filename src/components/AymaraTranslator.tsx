import { useState } from 'react';
import { translateText } from '../services/api';

interface AymaraTranslatorProps {
  text: string;
  className?: string;
}

export default function AymaraTranslator({ text, className = '' }: AymaraTranslatorProps) {
  const [translated, setTranslated] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const handleToggle = async () => {
    if (show) {
      setShow(false);
      return;
    }

    if (translated) {
      setShow(true);
      return;
    }

    setLoading(true);
    try {
      const result = await translateText(text, 'Aymara');
      setTranslated(result);
      setShow(true);
    } catch (err) {
      console.error('Error traduciendo a Aymara:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`space-y-2 mt-2 ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#8b5cf6]/30 bg-[#8b5cf6]/10 px-2.5 py-1 text-[11px] font-bold text-[#b794f6] hover:bg-[#8b5cf6]/20 transition active:scale-95 disabled:opacity-50"
      >
        <span role="img" aria-label="Whiphala / Bolivia flag" className="text-xs">
          🇧🇴
        </span>
        {loading ? (
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 border border-[#b794f6] border-t-transparent rounded-full animate-spin" />
            Tradiciendo...
          </span>
        ) : show ? (
          'Ocultar Aymara'
        ) : (
          'Traducir a Aymara'
        )}
      </button>

      {show && translated && (
        <div className="p-3 rounded-xl border border-[#2fd8d8]/30 bg-[#0c1130] text-xs leading-relaxed text-[#2fd8d8] italic text-left select-text transition duration-300 animate-fadeIn">
          <p className="font-bold text-[9px] uppercase tracking-wider text-[#5fe0e0]/70 mb-1">
            Aymara Aru (Traducción):
          </p>
          {translated}
        </div>
      )}
    </div>
  );
}
