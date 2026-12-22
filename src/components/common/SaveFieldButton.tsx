import React, { useState } from 'react';
import { Check, Save } from 'lucide-react';

interface SaveFieldButtonProps {
  onSave?: () => void;
  fieldName?: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const SaveFieldButton: React.FC<SaveFieldButtonProps> = ({
  onSave,
  fieldName = 'Field',
  className = '',
  size = 'sm'
}) => {
  const [saved, setSaved] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (onSave) {
      onSave();
    }
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
    }, 2000);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={`Save ${fieldName} to Database`}
      className={`inline-flex items-center gap-1 transition-all rounded px-1.5 py-0.5 text-[11px] font-semibold border ${
        saved
          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
          : 'bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border-slate-300 hover:border-blue-300'
      } ${size === 'md' ? 'px-2.5 py-1 text-xs' : ''} ${className}`}
    >
      {saved ? (
        <>
          <Check className="w-3 h-3 text-white" />
          <span>Saved</span>
        </>
      ) : (
        <>
          <Save className="w-3 h-3 opacity-70" />
          <span>Save</span>
        </>
      )}
    </button>
  );
};
