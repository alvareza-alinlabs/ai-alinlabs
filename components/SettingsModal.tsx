import React, { useState } from 'react';
import { MODELS, OUTPUT_FORMATS, DEFAULT_ACADEMIC_CONFIG } from '../constants';
import { ChatSettings, OutputFormat } from '../types';
import { X, Zap, BrainCircuit, Check, FileText, Code, Settings, MessageSquarePlus, BookOpen, Globe, Calendar } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ChatSettings;
  onUpdateSettings: (newSettings: ChatSettings) => void;
  theme: 'dark' | 'light';
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  settings, 
  onUpdateSettings,
  theme
}) => {
  const [isEditingInstruction, setIsEditingInstruction] = useState(false);

  if (!isOpen) return null;

  const academicConfig = settings.academicConfig || DEFAULT_ACADEMIC_CONFIG;

  const handleAcademicChange = (key: keyof typeof academicConfig, value: string) => {
     onUpdateSettings({
        ...settings,
        academicConfig: {
           ...academicConfig,
           [key]: value
        }
     });
  };

  const markdownComponents = {
        p({children}: any) {
            return <p className="mb-2 leading-relaxed">{children}</p>
        },
        a(props: any) {
            const {node, children, ...rest} = props;
            return (
                <a 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={`font-medium underline underline-offset-2 decoration-indigo-500/30 hover:decoration-indigo-500 transition-all ${
                        theme === 'dark' ? 'text-indigo-300 hover:text-indigo-200' : 'text-indigo-600 hover:text-indigo-700'
                    }`}
                    {...rest}
                >
                    {children}
                </a>
            )
        },
        ul({children}: any) {
            return <ul className="list-disc pl-4 my-1 flex flex-col items-start text-left">{children}</ul>
        },
        ol({children}: any) {
            return <ol className="list-decimal pl-4 my-1 flex flex-col items-start text-left">{children}</ol>
        },
        li({children}: any) {
            return <li className="pl-1 mb-1">{children}</li>
        },
        h1({children}: any) {
            return <h1 className="text-sm font-semibold mt-2 mb-1">{children}</h1>
        },
        h2({children}: any) {
            return <h2 className="text-[12.5px] font-semibold mt-2 mb-1">{children}</h2>
        },
        h3({children}: any) {
            return <h3 className="text-[12.5px] font-semibold mt-1 mb-1">{children}</h3>
        },
        blockquote({children}: any) {
            return (
                <blockquote className={`border-l-2 pl-2 py-0.5 my-2 italic ${
                    theme === 'dark' ? 'border-indigo-500/50 text-slate-400 bg-white/5 rounded-r-md' : 'border-indigo-500/50 text-slate-600 bg-[#FCFCFC] rounded-r-md'
                }`}>
                    {children}
                </blockquote>
            )
        }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div 
        className={`absolute inset-0 backdrop-blur-md ${theme === 'dark' ? 'bg-slate-950/80' : 'bg-white/60'}`}
        onClick={onClose}
      />
      
      <div className={`relative w-full max-w-lg border rounded-[2rem] shadow-2xl overflow-hidden scale-100 transition-transform flex flex-col max-h-[90vh] ${
        theme === 'dark' 
          ? 'bg-[#0f172a] border-indigo-500/20 shadow-[0_0_50px_rgba(0,0,0,0.5)]' 
          : 'bg-white border-slate-100/80 shadow-xl'
      }`}>
        {/* Glow effect inside modal */}
        {theme === 'dark' && <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[80px] -z-10"></div>}
        
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b flex-shrink-0 ${theme === 'dark' ? 'border-white/5' : 'border-slate-100'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
               <Settings size={20} />
            </div>
            <h2 className={`text-lg font-semibold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Konfigurasi Sistem</h2>
          </div>
          <button 
            onClick={onClose}
            className={`p-2 rounded-full transition-colors ${theme === 'dark' ? 'text-slate-500 hover:text-white hover:bg-white/5' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'}`}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar">
          
          {/* Model Selection */}
          <section>
            <h3 className="text-[12.5px] font-semibold text-slate-500 uppercase tracking-widest mb-4 ml-1">
              Pilih Engine AI
            </h3>
            <div className="grid gap-4">
              {MODELS.map((model) => {
                const isSelected = settings.modelId === model.id;
                return (
                  <button
                    key={model.id}
                    onClick={() => onUpdateSettings({ ...settings, modelId: model.id })}
                    className={`group relative flex items-start gap-4 p-4 rounded-[1.25rem] border text-left transition-all duration-300 ${
                      isSelected
                        ? (theme === 'dark' 
                            ? 'bg-indigo-600/10 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.1)]' 
                            : 'bg-indigo-50 border-indigo-200 shadow-[0_2px_10px_rgb(0,0,0,0.02)]')
                        : (theme === 'dark'
                            ? 'bg-white/5 border-transparent hover:bg-white/10 hover:border-white/10'
                            : 'bg-[#FCFCFC] border-transparent hover:bg-white hover:border-slate-100/80')
                    }`}
                  >
                    <div className={`p-3 rounded-xl shrink-0 transition-colors ${
                      isSelected 
                        ? 'bg-indigo-500 text-white' 
                        : (theme === 'dark' ? 'bg-[#2c2c2e] text-slate-400 group-hover:text-white' : 'bg-white text-slate-400 border border-slate-100/80 group-hover:text-indigo-600')
                    }`}>
                      {model.icon === 'flash' ? <Zap size={22} fill={isSelected ? "currentColor" : "none"} /> : <BrainCircuit size={22} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`font-semibold text-base ${
                          isSelected 
                            ? (theme === 'dark' ? 'text-indigo-200' : 'text-indigo-900') 
                            : (theme === 'dark' ? 'text-slate-200' : 'text-slate-700')
                        }`}>
                          {model.name}
                        </span>
                        {isSelected && <Check size={18} className="text-indigo-400" />}
                      </div>
                      <p className={`text-xs leading-relaxed opacity-80 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                        {model.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Output Format Selection */}
          <section>
            <h3 className="text-[12.5px] font-semibold text-slate-500 uppercase tracking-widest mb-4 ml-1">
              Mode Output
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {OUTPUT_FORMATS.map((format) => {
                const isSelected = settings.outputFormat === format.id;
                return (
                  <button
                    key={format.id}
                    onClick={() => onUpdateSettings({ ...settings, outputFormat: format.id as OutputFormat })}
                    className={`flex flex-col gap-3 p-4 rounded-[1.25rem] border text-left transition-all duration-300 ${
                      isSelected
                        ? (theme === 'dark'
                            ? 'bg-emerald-900/20 border-emerald-500/50 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-900')
                        : (theme === 'dark'
                            ? 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'
                            : 'bg-[#FCFCFC] border-transparent text-slate-500 hover:bg-white hover:border-slate-100/80')
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                       <div className={`p-2 rounded-lg ${
                         isSelected 
                           ? 'bg-emerald-500/20 text-emerald-400' 
                           : (theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-white border border-slate-100/80')
                       }`}>
                         {format.id === 'text' ? <FileText size={18} /> : format.id === 'code' ? <Code size={18} /> : <FileText size={18} />}
                       </div>
                       {isSelected && <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]"></div>}
                    </div>
                    <div>
                      <span className="font-semibold text-sm block">{format.name}</span>
                      <span className="text-[10px] text-slate-500 mt-1 block leading-tight">{format.description}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* === NEW: ACADEMIC FILTERS (Only show if Document mode) === */}
          {settings.outputFormat === 'document' && (
             <section className={`p-5 rounded-[1.25rem] border animate-in slide-in-from-top-4 duration-500 ${
                 theme === 'dark' 
                 ? 'bg-indigo-900/10 border-indigo-500/30' 
                 : 'bg-indigo-50 border-indigo-100'
             }`}>
                <div className="flex items-center gap-2 mb-4">
                    <BookOpen size={16} className={theme === 'dark' ? 'text-indigo-300' : 'text-indigo-600'} />
                    <h3 className={`text-[13px] font-semiboldt ${theme === 'dark' ? 'text-indigo-200' : 'text-indigo-800'}`}>
                        Filter Karya Ilmiah
                    </h3>
                </div>

                <div className="space-y-4">
                    
                    {/* Jenis Referensi */}
                    <div>
                        <label className={`block text-xs font-semibold mb-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Jenis Referensi</label>
                        <select 
                            value={academicConfig.sourceType}
                            onChange={(e) => handleAcademicChange('sourceType', e.target.value)}
                            className={`w-full p-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                                theme === 'dark' 
                                ? 'bg-[#1c1c1e] border-white/10 text-slate-200' 
                                : 'bg-white border-slate-100/80 text-slate-800'
                            }`}
                        >
                            <option value="all">Semua Jenis (Jurnal/Buku/Web)</option>
                            <option value="journal">Hanya Jurnal Ilmiah</option>
                            <option value="book">Hanya Buku Teks</option>
                            <option value="proceeding">Prosiding Konferensi</option>
                        </select>
                    </div>

                    {/* Lingkup */}
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                             <Globe size={12} className={theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} />
                             <label className={`block text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Lingkup Publikasi</label>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {['all', 'national', 'international'].map(opt => (
                                <button
                                    key={opt}
                                    onClick={() => handleAcademicChange('scope', opt)}
                                    className={`py-2 px-1 rounded-lg text-xs font-medium transition-colors border ${
                                        academicConfig.scope === opt
                                        ? (theme === 'dark' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-indigo-600 border-indigo-600 text-white')
                                        : (theme === 'dark' ? 'bg-[#2c2c2e] border-transparent text-slate-400 hover:bg-slate-700' : 'bg-white border-slate-100/80 text-slate-600 hover:bg-[#FCFCFC]')
                                    }`}
                                >
                                    {opt === 'all' ? 'Semua' : opt === 'national' ? 'Nasional' : 'Internasional'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Batasan Tahun */}
                    <div>
                         <div className="flex items-center gap-2 mb-2">
                             <Calendar size={12} className={theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} />
                             <label className={`block text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Batasan Tahun Penelitian</label>
                        </div>
                        <div className="flex items-center gap-3">
                            <input 
                                type="number" 
                                value={academicConfig.minYear}
                                onChange={(e) => handleAcademicChange('minYear', e.target.value)}
                                className={`w-full p-2 rounded-xl text-center text-sm border focus:outline-none ${
                                    theme === 'dark' ? 'bg-[#1c1c1e] border-white/10 text-white' : 'bg-white border-slate-100/80 text-slate-800'
                                }`}
                                placeholder="Min"
                            />
                            <span className="text-slate-500">-</span>
                            <input 
                                type="number" 
                                value={academicConfig.maxYear}
                                onChange={(e) => handleAcademicChange('maxYear', e.target.value)}
                                className={`w-full p-2 rounded-xl text-center text-sm border focus:outline-none ${
                                    theme === 'dark' ? 'bg-[#1c1c1e] border-white/10 text-white' : 'bg-white border-slate-100/80 text-slate-800'
                                }`}
                                placeholder="Max"
                            />
                        </div>
                    </div>

                </div>
             </section>
          )}

          {/* Custom Instruction */}
          <section>
             <div className="flex items-center gap-2 mb-4">
               <MessageSquarePlus size={16} className="text-indigo-500" />
               <h3 className="text-[12.5px] font-semibold text-slate-500 uppercase tracking-widest">
                Instruksi Sistem (Catatan Khusus)
               </h3>
             </div>
             <div 
               className={`relative rounded-[1.25rem] border transition-all cursor-text ${
               theme === 'dark' 
                ? 'bg-white/5 border-white/10 focus-within:border-indigo-500/50 focus-within:bg-white/10 hover:border-white/20' 
                : 'bg-[#FCFCFC] border-slate-100/80 focus-within:border-indigo-500/50 focus-within:bg-white hover:border-slate-300'
             }`}
             onClick={() => setIsEditingInstruction(true)}>
                {!isEditingInstruction && settings.customInstruction ? (
                    <div className={`w-full overflow-y-auto max-h-[250px] min-h-[100px] p-4 text-sm prose prose-sm max-w-none break-words ${theme === 'dark' ? 'prose-invert text-slate-200' : 'text-slate-800'}`}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                            {settings.customInstruction}
                        </ReactMarkdown>
                    </div>
                ) : (
                    <textarea 
                      autoFocus={isEditingInstruction}
                      onBlur={() => setIsEditingInstruction(false)}
                      value={settings.customInstruction || ''}
                      onChange={(e) => onUpdateSettings({ ...settings, customInstruction: e.target.value })}
                      placeholder="Contoh: Selalu jawab dengan gaya santai, Fokus pada angka dan data, atau Jangan gunakan singkatan..."
                      className={`w-full bg-transparent p-4 min-h-[100px] text-sm resize-none focus:outline-none ${
                        theme === 'dark' ? 'text-slate-200 placeholder-slate-600' : 'text-slate-800 placeholder-slate-300'
                      }`}
                    />
                )}
             </div>
             <p className="text-[10px] text-slate-500 mt-2 px-1">
               Catatan ini akan ditambahkan ke instruksi sistem AI dan mempengaruhi semua respon.
             </p>
          </section>

        </div>

        {/* Footer */}
        <div className={`p-6 border-t flex justify-end flex-shrink-0 ${theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]/50' : 'border-slate-100 bg-[#FCFCFC]'}`}>
          <button
            onClick={onClose}
            className={`px-6 py-3 font-semibold rounded-xl transition-colors shadow-[0_8px_30px_rgb(0,0,0,0.04)] active:scale-95 duration-300 ${
              theme === 'dark' 
                ? 'bg-white text-slate-900 hover:bg-indigo-50 shadow-white/10' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
            }`}
          >
            Terapkan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
};