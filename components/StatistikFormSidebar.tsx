import React, { useState, useEffect } from 'react';
import { X, Calculator, Plus, Trash2, Network, Database, ArrowLeft } from 'lucide-react';
import { ChatSettings, StatistikEngine, VariabelPenelitian } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export const STATISTIK_ENGINES_KUANTITATIF: StatistikEngine[] = ['SPSS', 'AMOS', 'SmartPLS', 'EViews', 'Stata', 'Lisrel', 'JASP', 'R'];
export const STATISTIK_ENGINES_KUALITATIF: StatistikEngine[] = ['NVivo', 'ATLAS.ti', 'MAXQDA'];

interface StatistikFormSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ChatSettings;
  onUpdateSettings: (newSettings: ChatSettings) => void;
  theme: 'dark' | 'light';
}

export const StatistikFormSidebar: React.FC<StatistikFormSidebarProps> = ({
  isOpen, onClose, settings, onUpdateSettings, theme
}) => {
  const [activeTab, setActiveTab] = useState<'kuantitatif' | 'kualitatif'>('kuantitatif');

  useEffect(() => {
     if (isOpen) {
       if (settings.statistikEngine && STATISTIK_ENGINES_KUALITATIF.includes(settings.statistikEngine)) {
          setActiveTab('kualitatif');
       } else {
          setActiveTab('kuantitatif');
       }
     }
  }, [isOpen]);

  useEffect(() => {
     if (!isOpen) return;
     const engines = activeTab === 'kuantitatif' ? STATISTIK_ENGINES_KUANTITATIF : STATISTIK_ENGINES_KUALITATIF;
     if (!settings.statistikEngine || !engines.includes(settings.statistikEngine)) {
         onUpdateSettings({ ...settings, statistikEngine: engines[0] });
     }
  }, [activeTab]);

  const engines = activeTab === 'kuantitatif' ? STATISTIK_ENGINES_KUANTITATIF : STATISTIK_ENGINES_KUALITATIF;

  const handleAddPertanyaan = () => {
    const currentList = settings.pertanyaanKuesioner || [];
    onUpdateSettings({
      ...settings,
      pertanyaanKuesioner: [...currentList, '']
    });
  };

  const handleUpdatePertanyaan = (index: number, value: string) => {
    const currentList = [...(settings.pertanyaanKuesioner || [])];
    currentList[index] = value;
    onUpdateSettings({ ...settings, pertanyaanKuesioner: currentList });
  };

  const handleRemovePertanyaan = (index: number) => {
    const currentList = [...(settings.pertanyaanKuesioner || [])];
    currentList.splice(index, 1);
    onUpdateSettings({ ...settings, pertanyaanKuesioner: currentList });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center sm:p-6 pointer-events-none">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-[#1c1c1e]/20 backdrop-blur-md pointer-events-auto"
            onClick={onClose}
          />

          {/* Modal Panel */}
          <motion.div
            initial={{ opacity: 0, y: "100%", scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: "100%", scale: 0.98 }}
            transition={{ type: 'spring', damping: 32, stiffness: 350, mass: 0.9 }}
            className={`pointer-events-auto relative w-full max-w-2xl max-h-[85vh] md:max-h-[90vh] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] flex flex-col overflow-x-hidden md:rounded-[2rem] rounded-t-[2rem] border-t md:border ${
              theme === 'dark' 
                ? 'bg-[#1c1c1e] border-white/5 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)]' 
                : 'bg-white border-slate-100/60'
            }`}
          >
            {/* Show handle bar ONLY mobile */}
            <div className="md:hidden w-full flex justify-center py-2.5 flex-shrink-0 absolute top-0 inset-x-0 z-10 pointer-events-none">
               <div className="w-12 h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-700/80"></div>
            </div>

            {/* Header */}
            <div className={`p-4 md:p-6 pt-7 md:pt-6 flex items-center justify-between flex-shrink-0 border-b ${
              theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]/40' : 'border-slate-50/80 bg-white/50 backdrop-blur-md'
            }`}>
              <div className="flex flex-row items-center gap-4 w-full">
                 <button onClick={onClose} className="p-1.5 -ml-1 rounded-full transition-all duration-300 md:hidden flex-shrink-0">
                    <ArrowLeft size={20} strokeWidth={1.25} className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'} />
                 </button>
                 <div className={`p-3 rounded-[1.25rem] shadow-[0_2px_10px_rgb(0,0,0,0.02)] hidden md:block ${
                   theme === 'dark' 
                   ? 'bg-gradient-to-br from-indigo-500/10 to-blue-500/10 text-indigo-400 ring-1 ring-indigo-500/10 text-indigo-500' 
                   : 'bg-gradient-to-br from-indigo-50/50 to-blue-50/50 text-indigo-600 ring-1 ring-indigo-100/50'
                 }`}>
                     <Calculator size={22} strokeWidth={1.25} className="drop-shadow-[0_2px_10px_rgb(0,0,0,0.02)]" />
                 </div>
                 <div className="flex-1">
                   <h2 className={`text-[17px] font-semibold tracking-wide leading-tight ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>
                     Form Statistik
                   </h2>
                   <div className="flex items-center gap-2 mt-1">
                     <p className={`text-[13px] font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                       Pengaturan Analisis
                     </p>
                     
                     {/* Auto/Manual Toggle Mini */}
                     <div className={`flex p-0.5 rounded-lg border ml-2 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.02)] ${theme === 'dark' ? 'bg-[#2c2c2e]/50 border-white/5/50' : 'bg-[#FCFCFC]/80 border-slate-100/80/50'}`}>
                       <button
                         onClick={() => onUpdateSettings({ ...settings, isAutoStatistik: true })}
                         className={`px-2 py-0.5 text-[10px] font-semibold rounded-md transition-all ${
                           settings.isAutoStatistik !== false
                             ? (theme === 'dark' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700')
                             : (theme === 'dark' ? 'text-slate-500 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700')
                         }`}
                       >
                         AUTO
                       </button>
                       <button
                         onClick={() => onUpdateSettings({ ...settings, isAutoStatistik: false })}
                         className={`px-2 py-0.5 text-[10px] font-semibold rounded-md transition-all ${
                           settings.isAutoStatistik === false
                             ? (theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700')
                             : (theme === 'dark' ? 'text-slate-500 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700')
                         }`}
                       >
                         MANUAL
                       </button>
                     </div>
                   </div>
                 </div>
              </div>
              <button onClick={onClose} className={`hidden md:block p-2 rounded-full transition-all duration-300 ${
                theme === 'dark' ? 'text-slate-400 hover:bg-[#2c2c2e] hover:text-white hover:scale-[1.02]' : 'text-slate-500 hover:bg-slate-200 hover:text-slate-800 hover:scale-[1.02]'
              }`}>
                <X size={18} />
              </button>
            </div>

            <div className={`flex-1 overflow-y-auto p-4 md:p-6 space-y-6 md:space-y-8 scrollbar-hide ${
                theme === 'dark' ? 'bg-[#0f172a]/50' : 'bg-[#FCFCFC]/50'
            }`}>
               <AnimatePresence mode="wait">
                 {settings.isAutoStatistik !== false ? (
                     <motion.div 
                        key="auto"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`p-5 rounded-[1.25rem] border text-sm leading-relaxed shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
                           theme === 'dark' 
                           ? 'bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/20 text-emerald-200/90' 
                           : 'bg-gradient-to-br from-emerald-50 to-teal-50/50 border-emerald-100 text-emerald-800'
                        }`}
                     >
                        <p className="mb-2"><strong>Mode Auto aktif:</strong></p>
                        <p className={theme === 'dark' ? 'text-emerald-300/80' : 'text-emerald-700/80'}>
                          Alat uji statistik, jumlah sampel/informan, dan pertanyaan pedoman akan otomatis beradaptasi dengan instruksi pada Prompt Editor Anda.
                        </p>
                        <p className={`mt-4 text-xs ${theme === 'dark' ? 'text-emerald-400/60' : 'text-emerald-600/70'}`}>
                          *Klik tombol <strong className="font-semibold">MANUAL</strong> di atas untuk mengatur parameter spesifik secara kustom.
                        </p>
                     </motion.div>
                 ) : (
                     <motion.div 
                        key="manual"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-8"
                     >
                         {/* Tipe Penelitian Toggle */}
                         <div className={`flex p-1 rounded-xl shadow-inner ${theme === 'dark' ? 'bg-[#1c1c1e]' : 'bg-slate-200/50'}`}>
                           <button
                             onClick={() => setActiveTab('kuantitatif')}
                             className={`flex-1 py-2 text-[12.5px] font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                               activeTab === 'kuantitatif'
                                 ? (theme === 'dark' ? 'bg-indigo-600 text-white shadow-[0_4px_20px_rgb(0,0,0,0.03)]' : 'bg-white text-indigo-600 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-black/5')
                                 : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                             }`}
                           >
                             <Database size={14} /> Kuantitatif
                           </button>
                           <button
                             onClick={() => setActiveTab('kualitatif')}
                             className={`flex-1 py-2 text-[12.5px] font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                               activeTab === 'kualitatif'
                                 ? (theme === 'dark' ? 'bg-indigo-600 text-white shadow-[0_4px_20px_rgb(0,0,0,0.03)]' : 'bg-white text-indigo-600 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-black/5')
                                 : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                             }`}
                           >
                             <Network size={14} /> Kualitatif
                           </button>
                         </div>
                
                         {/* Pilihan Mesin Statistik */}
                         <div>
                            <div className="flex items-center justify-between mb-3">
                               <label className={`text-[13px] font-semibold text-slate-500/90 ${theme === 'dark' ? 'text-slate-400' : ''}`}>
                                 Pilih Software/Mesin
                               </label>
                            </div>
                            <div className="grid grid-cols-4 gap-2.5">
                              {engines.map((engine) => (
                                <button
                                  key={engine}
                                  onClick={() => onUpdateSettings({ ...settings, statistikEngine: engine })}
                                  className={`py-2 px-1 text-[13px] font-medium rounded-xl transition-all duration-300 relative overflow-hidden ${
                                    settings.statistikEngine === engine
                                      ? (theme === 'dark' ? 'bg-slate-700 text-white shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-white/10' : 'bg-white text-slate-700 shadow-[0_2px_10px_rgba(0,0,0,0.06)] ring-1 ring-slate-200/50')
                                      : (theme === 'dark' ? 'bg-[#2c2c2e]/40 text-slate-400 hover:bg-[#2c2c2e]/80' : 'bg-[#FCFCFC]/50 text-slate-500 hover:bg-white hover:text-slate-700 hover:shadow-[0_2px_10px_rgb(0,0,0,0.02)]')
                                  }`}
                                >
                                  {settings.statistikEngine === engine && (
                                     <motion.div layoutId="engine-active" className={`absolute inset-0 opacity-20 pointer-events-none ${theme === 'dark' ? 'bg-indigo-500' : 'bg-indigo-200'}`} />
                                  )}
                                  <span className="relative z-10">{engine}</span>
                                </button>
                              ))}
                            </div>
                         </div>

                         {/* Jumlah Responden/Informan */}
                         <div>
                            <label className={`text-[13px] font-semibold text-slate-500/90 mb-2 block ${theme === 'dark' ? 'text-slate-400' : ''}`}>
                              Jumlah {activeTab === 'kuantitatif' ? 'Responden' : 'Informan / Partisipan'}
                            </label>
                            <input
                              type="number"
                              min="1"
                              placeholder={activeTab === 'kuantitatif' ? "Contoh: 150" : "Contoh: 10"}
                              value={settings.jumlahResponden || ''}
                              onChange={(e) => {
                                const val = parseInt(e.target.value);
                                onUpdateSettings({ ...settings, jumlahResponden: isNaN(val) ? undefined : val });
                              }}
                              className={`w-full text-[13.5px] rounded-[1.25rem] px-4 py-3 focus:outline-none transition-all duration-300 shadow-[0_2px_10px_rgb(0,0,0,0.02)] border ${
                                theme === 'dark' 
                                  ? 'bg-[#1c1c1e] border-white/5 text-slate-200 placeholder:text-slate-500 focus:border-white/20 focus:bg-[#2c2c2e]/90' 
                                  : 'bg-white/90 border-slate-100 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-slate-100/80 focus:shadow-[0_4px_20px_rgba(0,0,0,0.04)]'
                              }`}
                            />
                         </div>

                         {/* Pertanyaan Kuesioner / Wawancara */}
                         <div className="w-full">
                            <div className="flex items-center justify-between mb-3 border-t pt-6 border-slate-100/80 dark:border-white/5">
                              <label className={`text-[13px] font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                {activeTab === 'kuantitatif' ? 'Pertanyaan Kuesioner' : 'Pedoman Wawancara'}
                              </label>
                              <button 
                                onClick={handleAddPertanyaan} 
                                className={`px-2.5 py-1.5 flex items-center gap-1.5 text-[12.5px] font-semibold rounded-lg transition-all duration-300 flex-shrink-0 ${
                                  theme === 'dark'
                                  ? 'bg-emerald-400/10 text-emerald-400 hover:bg-emerald-500/20'
                                  : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                }`}
                              >
                                <Plus size={14} /> Tambah
                              </button>
                            </div>
                            <div className="space-y-3 w-full">
                              <AnimatePresence initial={false}>
                                {settings.pertanyaanKuesioner?.map((pertanyaan, idx) => (
                                  <motion.div 
                                    key={idx}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0, scale: 0.98 }}
                                    className={`flex items-start gap-3 p-3 rounded-xl border w-full overflow-hidden transition-colors duration-300 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
                                      theme === 'dark' 
                                      ? 'bg-[#2c2c2e]/50 border-white/5/80 focus-within:border-indigo-500/50 focus-within:bg-[#2c2c2e]' 
                                      : 'bg-white border-slate-100/80 focus-within:border-indigo-500/30'
                                    }`}
                                  >
                                    <div className={`mt-1.5 text-[12.5px] font-semibold w-5 text-center flex-shrink-0 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                                      {idx + 1}
                                    </div>
                                    <textarea
                                      placeholder={`Masukkan pertanyaan ${idx + 1}...`}
                                      value={pertanyaan}
                                      onChange={(e) => handleUpdatePertanyaan(idx, e.target.value)}
                                      rows={2}
                                      className={`flex-1 min-w-0 text-sm bg-transparent border-none focus:ring-0 px-1 py-1 resize-none outline-none leading-relaxed ${
                                        theme === 'dark' ? 'text-slate-200 placeholder:text-slate-600' : 'text-slate-800 placeholder:text-slate-400'
                                      }`}
                                    />
                                    <button 
                                      onClick={() => handleRemovePertanyaan(idx)} 
                                      className={`p-2 mt-0.5 rounded-lg flex-shrink-0 transition-colors ${
                                        theme === 'dark'
                                        ? 'text-red-400/70 hover:bg-red-500/10 hover:text-red-400'
                                        : 'text-red-500/70 hover:bg-red-50 hover:text-red-600'
                                      }`}
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </motion.div>
                                ))}
                              </AnimatePresence>
                              {(!settings.pertanyaanKuesioner || settings.pertanyaanKuesioner.length === 0) && (
                                <motion.div 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className={`text-xs text-center p-6 rounded-xl border border-dashed w-full ${
                                    theme === 'dark' ? 'border-white/5 bg-[#2c2c2e]/30 text-slate-500' : 'border-slate-300 bg-[#FCFCFC] text-slate-500'
                                  }`}
                                >
                                  Belum ada pertanyaan yang ditambahkan.
                                </motion.div>
                              )}
                            </div>
                         </div>
                     </motion.div>
                 )}
               </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
