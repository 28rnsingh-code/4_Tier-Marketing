import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Save, CheckCircle2, Database } from 'lucide-react';

interface GlobalBottomSaveBarProps {
  sectionTitle?: string;
}

export const GlobalBottomSaveBar: React.FC<GlobalBottomSaveBarProps> = ({ sectionTitle }) => {
  const { saveAllDataToDatabase, activeBusinessKey } = useApp();
  const [savedJustNow, setSavedJustNow] = useState(false);

  const handleSave = () => {
    saveAllDataToDatabase();
    setSavedJustNow(true);
    setTimeout(() => setSavedJustNow(false), 2500);
  };

  return (
    <div className="mt-8 pt-5 border-t border-[#E5DDD0] bg-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm border">
      <div className="flex items-center gap-3 text-center sm:text-left">
        <div className="w-10 h-10 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] flex items-center justify-center shrink-0">
          <Database className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-[#111111]">
            {sectionTitle || 'Workspace Sync'} · Key{' '}
            <span className="font-mono text-[#6D28D9]">{activeBusinessKey}</span>
          </p>
          <p className="text-xs text-[#71717A]">
            Changes persist automatically across all 4 tiers. Click Save to commit a manual checkpoint.
          </p>
        </div>
      </div>

      <button
        onClick={handleSave}
        className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 ${
          savedJustNow
            ? 'bg-[#5B21B6] text-white'
            : 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white'
        }`}
      >
        {savedJustNow ? (
          <>
            <CheckCircle2 className="w-4 h-4" />
            Saved to Workspace
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            Save All Data
          </>
        )}
      </button>
    </div>
  );
};
