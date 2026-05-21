import React from 'react';
import { FileText, Sparkles, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatSettings } from '../../types';

interface ThesisMetadataFormProps {
  settings: ChatSettings;
  onUpdateSettings: (s: ChatSettings) => void;
  theme: 'dark' | 'light';
  showVariables: boolean;
  setShowVariables: (s: boolean) => void;
  isExtractingVars: boolean;
  handleExtractVariables: () => void;
}

export const ThesisMetadataForm: React.FC<ThesisMetadataFormProps> = ({
  settings,
  onUpdateSettings,
  theme,
  showVariables,
  setShowVariables,
  isExtractingVars,
  handleExtractVariables
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="flex items-center gap-2.5">
          <div className={`p-1.5 rounded-md ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
             <FileText size={16} />
          </div>
          <h3 className={`font-semibold tracking-wide text-sm uppercase ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>
            Data Pokok Penelitian
          </h3>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5 sm:col-span-2">
          <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Metode</label>
          <select 
              value={settings.thesisMetode || 'kuantitatif'} 
              onChange={(e) => onUpdateSettings({ ...settings, thesisMetode: e.target.value as any })}
              className={`w-full p-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
                theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white focus:border-indigo-500 focus:ring-indigo-500/50' : 'bg-white border-slate-100/80 text-slate-800 focus:border-indigo-400 focus:ring-indigo-400/50'
              }`}
          >
              <option value="kuantitatif">Kuantitatif</option>
              <option value="kualitatif">Kualitatif</option>
          </select>
        </div>
        <div className="space-y-1.5 sm:col-span-1">
          <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Jurusan / Fakultas</label>
          <input 
            type="text" 
            value={settings.thesisJurusan || ''}
            onChange={(e) => onUpdateSettings({ ...settings, thesisJurusan: e.target.value })}
            className={`w-full p-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
              theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white focus:border-indigo-500' : 'bg-white border-slate-100/80 text-slate-800 focus:border-indigo-400'
            }`}
            placeholder="Misal: Manajemen"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-1">
          <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Bidang Konsentrasi Penelitian</label>
          <input 
            type="text" 
            value={settings.thesisKonsentrasi || ''}
            onChange={(e) => onUpdateSettings({ ...settings, thesisKonsentrasi: e.target.value })}
            className={`w-full p-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
              theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white focus:border-indigo-500' : 'bg-white border-slate-100/80 text-slate-800 focus:border-indigo-400'
            }`}
            placeholder="Misal: Manajemen Pemasaran"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Judul Penelitian / Deskripsi</label>
          <div className="relative">
            <input 
              type="text" 
              value={settings.thesisTitle || ''}
              onChange={(e) => onUpdateSettings({ ...settings, thesisTitle: e.target.value })}
              className={`w-full p-2.5 pr-10 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
                theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white focus:border-indigo-500' : 'bg-white border-slate-100/80 text-slate-800 focus:border-indigo-400'
              }`}
              placeholder="Masukkan judul riset atau deskripsi..."
            />
            <button
              onClick={() => {
                  setShowVariables(true);
                  handleExtractVariables();
              }}
              disabled={isExtractingVars || !settings.thesisTitle}
              title="Ekstrak & Isi Otomatis dengan AI"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-amber-500 hover:bg-amber-500/10 transition-colors disabled:opacity-50 flex items-center justify-center"
            >
              {isExtractingVars ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {(showVariables || settings.thesisX1 || settings.thesisX2 || settings.thesisY || settings.thesisLokasi || settings.thesisBatasan || (settings.thesisXVariables && settings.thesisXVariables.length > 0)) && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2 overflow-hidden"
            >
              {(() => {
                const xVars = settings.thesisXVariables && settings.thesisXVariables.length > 0
                  ? settings.thesisXVariables
                  : [settings.thesisX1 || '', settings.thesisX2 || ''].filter(Boolean);
                if (xVars.length === 0) xVars.push('');
                return xVars.map((val, idx) => (
                  <div className="space-y-1.5" key={`xvar-${idx}`}>
                    <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'} flex justify-between items-center`}>
                      <span>Variabel X{xVars.length > 1 ? ` ${idx + 1}` : ''}</span>
                      <div className="flex items-center gap-2">
                        {idx > 0 && (
                          <button 
                            type="button" 
                            onClick={() => {
                               const newVars = [...xVars];
                               newVars.splice(idx, 1);
                               onUpdateSettings({ ...settings, thesisXVariables: newVars, thesisX1: newVars[0] || '', thesisX2: newVars[1] || '' });
                            }}
                            className="text-[10px] text-red-500 hover:text-red-700 flex items-center"
                          >
                            <X size={10} className="mr-0.5" /> Hapus
                          </button>
                        )}
                        {idx === xVars.length - 1 && (
                          <button
                            type="button"
                            title="Tambah Variabel X"
                            onClick={() => {
                               const newVars = [...xVars, ''];
                               onUpdateSettings({ ...settings, thesisXVariables: newVars, thesisX1: newVars[0] || '', thesisX2: newVars[1] || '' });
                            }}
                            className={`text-[10px] font-medium underline flex items-center transition-colors ${theme === 'dark' ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-600 hover:text-indigo-800'}`}
                          >
                            + Tambah
                          </button>
                        )}
                      </div>
                    </label>
                    <input 
                      type="text" 
                      value={val}
                      placeholder={`Misal: Kualitas Produk...`}
                      onChange={(e) => {
                        const newVars = [...xVars];
                        newVars[idx] = e.target.value;
                        onUpdateSettings({ ...settings, thesisXVariables: newVars, thesisX1: newVars[0] || '', thesisX2: newVars[1] || '' });
                      }}
                      className={`w-full p-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
                        theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white' : 'bg-white border-slate-100/80 text-slate-800'
                      }`}
                    />
                  </div>
                ));
              })()}
              {(() => {
                const yVars = settings.thesisYVariables && settings.thesisYVariables.length > 0
                  ? settings.thesisYVariables
                  : [settings.thesisY || ''].filter(Boolean);
                if (yVars.length === 0) yVars.push('');
                return yVars.map((val, idx) => (
                  <div className="space-y-1.5" key={`yvar-${idx}`}>
                    <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'} flex justify-between items-center`}>
                      <span>Variabel Y{yVars.length > 1 ? ` ${idx + 1}` : ''} (Terikat)</span>
                      <div className="flex items-center gap-2">
                        {idx > 0 && (
                          <button 
                            type="button" 
                            onClick={() => {
                               const newVars = [...yVars];
                               newVars.splice(idx, 1);
                               onUpdateSettings({ ...settings, thesisYVariables: newVars, thesisY: newVars[0] || '' });
                            }}
                            className="text-[10px] text-red-500 hover:text-red-700 flex items-center"
                          >
                            <X size={10} className="mr-0.5" /> Hapus
                          </button>
                        )}
                        {idx === yVars.length - 1 && (
                          <button
                            type="button"
                            title="Tambah Variabel Y"
                            onClick={() => {
                               const newVars = [...yVars, ''];
                               onUpdateSettings({ ...settings, thesisYVariables: newVars, thesisY: newVars[0] || '' });
                            }}
                            className={`text-[10px] font-medium underline flex items-center transition-colors ${theme === 'dark' ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-600 hover:text-indigo-800'}`}
                          >
                            + Tambah
                          </button>
                        )}
                      </div>
                    </label>
                    <input 
                      type="text" 
                      value={val}
                      placeholder={`Misal: Kepuasan Pelanggan...`}
                      onChange={(e) => {
                        const newVars = [...yVars];
                        newVars[idx] = e.target.value;
                        onUpdateSettings({ ...settings, thesisYVariables: newVars, thesisY: newVars[0] || '' });
                      }}
                      className={`w-full p-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
                        theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white' : 'bg-white border-slate-100/80 text-slate-800'
                      }`}
                    />
                  </div>
                ));
              })()}
              <div className="space-y-1.5 sm:col-span-2">
                <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Objek Penelitian / Lokasi</label>
                <input 
                  type="text" 
                  value={settings.thesisLokasi || ''}
                  onChange={(e) => onUpdateSettings({ ...settings, thesisLokasi: e.target.value })}
                  className={`w-full p-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
                    theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white' : 'bg-white border-slate-100/80 text-slate-800'
                  }`}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Batasan Penelitian</label>
                <input 
                  type="text" 
                  value={settings.thesisBatasan || ''}
                  onChange={(e) => onUpdateSettings({ ...settings, thesisBatasan: e.target.value })}
                  className={`w-full p-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
                    theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white' : 'bg-white border-slate-100/80 text-slate-800'
                  }`}
                  placeholder="Opsional: Batasan ruang lingkup penelitian..."
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
