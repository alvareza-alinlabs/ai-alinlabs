import React, { useState } from 'react';
import { Edit2, X, ChevronUp, ChevronDown, BookOpen, Layers } from 'lucide-react';
import { ChatSettings } from '../../types';

interface ReferenceListProps {
  theme: 'dark' | 'light';
  settings: ChatSettings;
  expandedRefs: string[];
  setRefFormInfo: (info: any) => void;
  setShowRefForm: (v: boolean) => void;
  onUpdateSettings: (s: ChatSettings) => void;
  toggleRefExpand: (id: string) => void;
}

export const ReferenceList: React.FC<ReferenceListProps> = ({
  theme,
  settings,
  expandedRefs,
  setRefFormInfo,
  setShowRefForm,
  onUpdateSettings,
  toggleRefExpand
}) => {
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);

  if (!settings.referensiList || settings.referensiList.length === 0) {
      return (
          <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 py-6">
              <BookOpen size={24} className="mb-2" />
              <p className="text-xs">Belum ada referensi spesifik yang ditambahkan.</p>
          </div>
      );
  }

  const toggleGroup = (groupName: string) => {
      setExpandedGroups(prev => 
          prev.includes(groupName) ? prev.filter(g => g !== groupName) : [...prev, groupName]
      );
  };

  const groupedRefs: Record<string, typeof settings.referensiList> = {};
  settings.referensiList.forEach(ref => {
      const g = (ref.teori && ref.teori.length > 0) ? ref.teori.join(', ') : 'Tanpa Teori';
      if (!groupedRefs[g]) groupedRefs[g] = [];
      groupedRefs[g].push(ref);
  });

  return (
    <div className="space-y-4 mt-3">
        {Object.keys(groupedRefs).map(groupName => {
            const groupList = groupedRefs[groupName];
            const isGroupExpanded = expandedGroups.includes(groupName);

            return (
                <div key={groupName} className={`rounded-xl border shadow-[0_2px_10px_rgb(0,0,0,0.02)] overflow-hidden ${theme === 'dark' ? 'bg-[#2c2c2e] border-white/5/50' : 'bg-white border-slate-100/80/60'}`}>
                    <button 
                        onClick={() => toggleGroup(groupName)}
                        className={`w-full flex items-center justify-between p-3 text-left transition-colors ${theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-[#FCFCFC]'}`}
                    >
                        <div className="flex items-center gap-2">
                            <Layers size={16} className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
                            <span className={`text-[12.5px] font-semibold leading-tight ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>
                                {groupName}
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${theme === 'dark' ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-100 text-blue-700'}`}>
                                {groupList.length} Referensi
                            </span>
                            {isGroupExpanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                        </div>
                    </button>
                    
                    {isGroupExpanded && (
                        <div className={`p-3 pt-0 space-y-3 ${theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-white'}`}>
                            {groupList.map((refItem, idx) => {
                                const isItemExpanded = expandedRefs.includes(refItem.id); 
                                return (
                                    <div key={refItem.id} className={`p-3 rounded-xl border relative shadow-[0_2px_10px_rgb(0,0,0,0.02)] group/item ${theme === 'dark' ? 'bg-[#1e293b] border-white/5' : 'bg-[#FCFCFC] border-slate-100/80'}`}>
                                        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover/item:opacity-100 transition-all">
                                            <button
                                                onClick={() => {
                                                    setRefFormInfo([{
                                                        judul: refItem.judul || '',
                                                        link: refItem.link || '',
                                                        abstrak: refItem.abstrak || '',
                                                        teori: refItem.teori.join(', ') || ''
                                                    }]);
                                                    setShowRefForm(true);
                                                    const newList = settings.referensiList?.filter(r => r.id !== refItem.id) || [];
                                                    const newStr = newList.map(r => `\n\n--- Referensi ${r.judul ? r.judul + ' - ' : ''}${r.teori.join(', ') || '-'} ---\n${r.judul ? 'Judul: ' + r.judul + '\n' : ''}Link: ${r.link || '-'}\nMendukung Teori: ${r.teori.join(', ') || '-'}\nSitasi: ${r.sitasi || '-'}\nDaftar Pustaka: ${r.daftarPustaka || '-'}\nRingkasan Korelasi:\n${r.ringkasan || '-'}\nAbstrak Original:\n${r.abstrak || '-'}\n`).join('');
                                                    onUpdateSettings({ 
                                                        ...settings, 
                                                        referensiList: newList,
                                                        daftarReferensi: newStr
                                                    });
                                                }}
                                                className={`p-1.5 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors`}
                                                title="Edit Referensi"
                                            >
                                                <Edit2 size={12} />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    const newList = settings.referensiList?.filter(r => r.id !== refItem.id) || [];
                                                    const newStr = newList.map(r => `\n\n--- Referensi ${r.judul ? r.judul + ' - ' : ''}${r.teori.join(', ') || '-'} ---\n${r.judul ? 'Judul: ' + r.judul + '\n' : ''}Link: ${r.link || '-'}\nMendukung Teori: ${r.teori.join(', ') || '-'}\nSitasi: ${r.sitasi || '-'}\nDaftar Pustaka: ${r.daftarPustaka || '-'}\nRingkasan Korelasi:\n${r.ringkasan || '-'}\nAbstrak Original:\n${r.abstrak || '-'}\n`).join('');
                                                    onUpdateSettings({ 
                                                        ...settings, 
                                                        referensiList: newList,
                                                        daftarReferensi: newStr
                                                    });
                                                }}
                                                className={`p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors`}
                                                title="Hapus Referensi"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                        <div 
                                            className="flex items-center gap-2 mb-3 cursor-pointer"
                                            onClick={(e) => { e.stopPropagation(); toggleRefExpand(refItem.id); }}
                                        >
                                            <div className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                                                <BookOpen size={14} />
                                            </div>
                                            <h5 className={`text-xs font-semibold tracking-wider line-clamp-1 pr-6 flex-1 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                                                {refItem.judul ? refItem.judul : `REFERENSI`}
                                            </h5>
                                        </div>
                                        
                                        <div className="space-y-3 text-xs leading-relaxed">
                                            {refItem.link && (
                                                <div className="flex gap-2">
                                                <span className={`font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} min-w-[90px]`}>Link Jurnal:</span>
                                                <a href={refItem.link.replace(/^DOI:\s*/i, '')} target="_blank" rel="noreferrer" className={`truncate hover:underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                                                    {refItem.link.replace(/^DOI:\s*/i, '')}
                                                </a>
                                                </div>
                                            )}
                                            {isItemExpanded && (
                                            <div className="space-y-3 mt-3 pt-3 border-t border-slate-100/80/50 dark:border-white/5/50">
                                            {refItem.sitasi && (
                                                <div className="flex gap-2">
                                                <span className={`font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} min-w-[90px]`}>Sitasi (Contoh):</span>
                                                <p className={`font-mono text-[11px] ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{refItem.sitasi}</p>
                                                </div>
                                            )}
                                            {refItem.daftarPustaka && (
                                                <div className={`p-2 rounded mt-2 border-l-2 ${theme === 'dark' ? 'bg-[#1c1c1e] border-blue-500/50 text-slate-300' : 'bg-white border-blue-400 text-slate-700'} shadow-[0_2px_10px_rgb(0,0,0,0.02)]`}>
                                                <span className={`block font-semibold mb-1 text-[10px] uppercase tracking-wider ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>Daftar Pustaka (APA Style)</span>
                                                <p className="line-clamp-4">{refItem.daftarPustaka}</p>
                                                </div>
                                            )}
                                            {refItem.ringkasan && (
                                                <div className="flex gap-2 flex-col mt-2 pt-2 border-t border-slate-100/80 dark:border-white/5">
                                                <span className={`font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Ringkasan & Korelasi Topik:</span>
                                                <p className={`${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} italic`}>{refItem.ringkasan}</p>
                                                </div>
                                            )}
                                            {refItem.abstrak && (
                                                <div className="flex gap-2 flex-col mt-2 pt-2 border-t border-slate-100/80 dark:border-white/5">
                                                <span className={`font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Abstrak Original:</span>
                                                <p className={`line-clamp-4 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{refItem.abstrak}</p>
                                                </div>
                                            )}
                                            </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            );
        })}
    </div>
  );
};
