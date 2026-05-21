
import React, { useState, useEffect } from 'react';
import { Sparkles, Code, FileText, BrainCircuit, ArrowRight } from 'lucide-react';

interface WelcomeScreenProps {
  onPromptSelect: (text: string, type: 'text' | 'document' | 'code') => void;
  theme: 'dark' | 'light';
  hideCards?: boolean;
  className?: string;
  authMode?: 'authenticated' | 'demo' | 'locked';
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ 
  onPromptSelect, 
  theme, 
  hideCards = false,
  className = "",
  authMode = 'demo'
}) => {
  const [usedPrompts, setUsedPrompts] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('ailab_welcome_prompts_used');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (authMode === 'authenticated') {
      localStorage.removeItem('ailab_welcome_prompts_used');
      setUsedPrompts([]);
    }
  }, [authMode]);

  const allSuggestions = [
    {
      id: "karya_ilmiah",
      icon: <FileText size={20} />,
      title: "Karya Ilmiah",
      desc: "Skripsi & Jurnal",
      prompt: "Buatkan kerangka bab 1 skripsi tentang dampak AI terhadap pendidikan di Indonesia.",
      type: 'document' as const,
      color: "from-indigo-400 to-indigo-600"
    },
    {
      id: "koding",
      icon: <Code size={20} />,
      title: "Koding",
      desc: "Debug & Fitur",
      prompt: "Buatkan komponen React untuk form login dengan validasi dan styling Tailwind CSS.",
      type: 'code' as const,
      color: "from-indigo-400 to-indigo-600"
    },
    {
      id: "analisis",
      icon: <BrainCircuit size={20} />,
      title: "Analisis",
      desc: "Bedah Topik",
      prompt: "Jelaskan konsep Quantum Computing dengan analogi sederhana untuk pemula.",
      type: 'text' as const,
      color: "from-indigo-400 to-indigo-600"
    },
    {
      id: "kreatif",
      icon: <Sparkles size={20} />,
      title: "Kreatif",
      desc: "Ide Konten",
      prompt: "Buatkan 5 ide konten TikTok viral untuk mempromosikan produk kopi lokal.",
      type: 'text' as const,
      color: "from-indigo-400 to-indigo-600"
    }
  ];

  const suggestions = authMode === 'demo' 
      ? allSuggestions.filter(s => !usedPrompts.includes(s.id))
      : allSuggestions;

  const handleSelect = (item: typeof allSuggestions[0]) => {
     if (authMode === 'demo') {
        const updated = [...usedPrompts, item.id];
        setUsedPrompts(updated);
        localStorage.setItem('ailab_welcome_prompts_used', JSON.stringify(updated));
     }
     onPromptSelect(item.prompt, item.type);
  };

  return (
    <div className={`flex flex-col items-center justify-center p-4 md:p-6 animate-in fade-in duration-700 min-h-[400px] flex-1 ${className}`}>
      
      {/* Hero Section */}
      <div className={`text-center max-w-2xl mx-auto mb-8 md:mb-12`}>
        {/* Logo Container - Tanpa Card */}
        <div className={`relative mx-auto flex items-center justify-center w-24 h-24 md:w-32 md:h-32 mb-8 md:mb-10`}>
           <img 
              src="/gambar/logo-icon.png" 
              alt="Alin Labs" 
              className="w-full h-full object-contain relative z-10"
           />
        </div>

        <h1 className="text-4xl md:text-6xl font-semibold mb-4 md:mb-6 tracking-tight flex flex-col items-center gap-1 md:gap-2">
          <span className="text-slate-900 dark:text-white">Selamat Datang di</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-blue-700 dark:from-indigo-400 dark:to-indigo-600">Alin Labs</span>
        </h1>
        
        <p className="text-base md:text-2xl font-light leading-relaxed max-w-xl mx-auto text-slate-500 dark:text-slate-400">
          Laboratorium AI cerdas untuk menulis dokumen ilmiah, koding, dan eksplorasi ide tanpa batas.
        </p>
      </div>

      {/* Grid Cards - Updated for 2x2 on Mobile */}
      {!hideCards && (
        <div className="grid grid-cols-2 md:grid-cols-2 gap-3 md:gap-4 w-full">
          {suggestions.map((item, index) => (
            <button
              key={index}
              onClick={() => handleSelect(item)}
              className={`group relative p-3 md:p-5 rounded-[1.25rem] text-left border transition-all duration-300 hover:-translate-y-1 ${
                theme === 'dark' 
                  ? 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-indigo-500/30' 
                  : 'bg-white border-slate-100/80 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-100'
              }`}
            >
              <div className={`absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block ${
                  theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
              }`}>
                  <ArrowRight size={20} className="-rotate-45 group-hover:rotate-0 transition-transform duration-300" />
              </div>

              <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl mb-3 md:mb-4 flex items-center justify-center text-white bg-gradient-to-br shadow-[0_8px_30px_rgb(0,0,0,0.04)] ${item.color}`}>
                {item.icon}
              </div>
              
              <h3 className={`text-sm md:text-lg font-semibold mb-0.5 md:mb-1 ${
                theme === 'dark' ? 'text-slate-100 group-hover:text-indigo-300' : 'text-slate-800 group-hover:text-indigo-600'
              }`}>
                {item.title}
              </h3>
              
              <p className={`text-xs md:text-sm leading-tight md:leading-relaxed opacity-80 line-clamp-2 ${
                theme === 'dark' ? 'text-slate-400 group-hover:text-slate-300' : 'text-slate-500 group-hover:text-slate-600'
              }`}>
                {item.desc}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
