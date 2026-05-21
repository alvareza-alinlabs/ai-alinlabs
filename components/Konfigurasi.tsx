
import React, { useState } from 'react';
import { ChatSettings, OutputFormat, StatistikEngine } from '../types';
import { MODELS, OUTPUT_FORMATS } from '../constants';
import { Zap, BrainCircuit, Check, FileText, Code, Network, Image as ImageIcon, Calculator, Settings2, MessageCircle, Download, RefreshCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const getFormatIcon = (id: string, size: number) => {
  switch (id) {
    case 'image': return <ImageIcon size={size} strokeWidth={1.25} />;
    case 'text': return <MessageCircle size={size} strokeWidth={1.25} />;
    case 'document': return <FileText size={size} strokeWidth={1.25} />;
    case 'code': return <Code size={size} strokeWidth={1.25} />;
    case 'mindmap': return <Network size={size} strokeWidth={1.25} />;
    case 'statistik': return <Calculator size={size} strokeWidth={1.25} />;
    default: return <FileText size={size} strokeWidth={1.25} />;
  }
};

interface KonfigurasiProps {
  settings: ChatSettings;
  onUpdateSettings: (newSettings: ChatSettings) => void;
  theme: 'dark' | 'light';
}

export const Konfigurasi: React.FC<KonfigurasiProps> = ({ settings, onUpdateSettings, theme }) => {
  const selectedFormatName = OUTPUT_FORMATS.find(f => f.id === settings.outputFormat)?.name;
  const [isEditingInstruction, setIsEditingInstruction] = useState(false);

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
    <div className="flex flex-col flex-1 min-h-full space-y-5 px-1 pt-0 animate-in fade-in zoom-in-95 duration-300">
      
      {/* Output Format */}
      <section className="flex-shrink-0">
        <h3 className="text-[13px] font-semibold text-slate-500/90 mb-3 ml-1">Mode Output</h3>
        <div className="grid grid-cols-3 gap-3">
          {OUTPUT_FORMATS.map((format) => {
            const isSelected = settings.outputFormat === format.id;
            return (
              <button
                key={format.id}
                onClick={() => {
                  onUpdateSettings({ ...settings, outputFormat: format.id as OutputFormat });
                  if (format.id === 'statistik') {
                      window.dispatchEvent(new CustomEvent('open-statistik-sidebar'));
                  } else {
                      window.dispatchEvent(new CustomEvent('close-statistik-sidebar'));
                  }
                }}
                title={format.name}
                className={`flex items-center justify-center p-3 rounded-[1.25rem] transition-all duration-300 ease-out aspect-square ${
                  isSelected
                    ? (theme === 'dark'
                        ? 'bg-slate-700 text-white shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-white/10'
                        : 'bg-white text-slate-800 shadow-[0_2px_12px_rgba(0,0,0,0.06)] ring-1 ring-slate-200/50 -translate-y-0.5')
                    : (theme === 'dark'
                        ? 'bg-[#2c2c2e]/40 text-slate-400 hover:bg-slate-700/80 hover:text-slate-200 hover:-translate-y-[1px]'
                        : 'bg-[#FCFCFC]/70 text-slate-500 hover:bg-white hover:text-slate-700 hover:-translate-y-[1px] hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)]')
                }`}
              >
                {getFormatIcon(format.id, 22)}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-col items-center gap-2 animate-in fade-in slide-in-from-bottom-1 duration-300">
            <span className={`text-xs font-medium tracking-wide ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
              {selectedFormatName}
            </span>
        </div>
      </section>

      {/* Custom Instruction */}
      <section className="flex-1 flex flex-col min-h-[250px] pb-4 mt-2">
         <div className="flex items-center gap-2 mb-3 ml-1 flex-shrink-0">
           <h3 className="text-[13px] font-semibold text-slate-500/90">
            Instruksi Sistem
           </h3>
         </div>
         <div 
           className={`relative rounded-[1.25rem] flex-1 min-h-[200px] transition-all duration-300 ease-out flex flex-col cursor-text shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
           theme === 'dark' 
            ? 'bg-[#1c1c1e]/50 border border-white/5 focus-within:border-white/20' 
            : 'bg-white/80 border border-slate-100 focus-within:border-slate-100/80 focus-within:bg-white focus-within:shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:bg-white'
         }`}
         onClick={() => setIsEditingInstruction(true)}>
             {!isEditingInstruction && settings.customInstruction ? (
                 <div className={`w-full overflow-y-auto h-full flex-1 p-3 text-xs prose prose-sm max-w-none break-words ${theme === 'dark' ? 'prose-invert text-slate-200' : 'text-slate-800'}`}>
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
                  placeholder="Contoh: Gaya bahasa santai..."
                  className={`w-full h-full flex-1 min-h-[200px] bg-transparent p-4 text-xs leading-relaxed resize-none focus:outline-none rounded-[1.25rem] ${
                    theme === 'dark' ? 'text-slate-300 placeholder-slate-600/70' : 'text-slate-700 placeholder-slate-300/80'
                  }`}
                />
             )}
         </div>
      </section>

      {/* Reset Cache */}
      <section className="mt-4 mb-6">
         <button
            onClick={async () => {
                if (window.confirm("Apakah anda yakin akan mereset data cache anda? Semua sesi tidak tersimpan akan hilang.")) {
                    localStorage.clear();
                    sessionStorage.clear();
                    try {
                        const localforage = (await import('localforage')).default;
                        await localforage.clear();
                    } catch (e) {
                      console.error(e);
                    }
                    window.location.replace('/');
                }
            }}
            className={`w-full flex items-center justify-center gap-2 p-3 rounded-[1.25rem] text-[13px] font-semibold transition-all duration-300 border ${
              theme === 'dark'
                ? 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20 hover:text-red-300'
                : 'bg-red-50 text-red-600 border-red-100 hover:bg-red-100 hover:border-red-200'
            }`}
            title="Reset Data Cache"
         >
            <RefreshCcw size={16} />
            <span>Reset Data & Cache</span>
         </button>
      </section>
    </div>
  );
};
