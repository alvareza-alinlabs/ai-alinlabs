import React, { useState, useRef, useEffect } from 'react';
import { X, Loader2, ChevronDown, Check, Plus, Trash2 } from 'lucide-react';

interface ReferenceInputFormProps {
  theme: 'dark' | 'light';
  refFormInfo: any[];
  setRefFormInfo: (v: any[]) => void;
  availableOptions: any[];
  handleAddReference: () => void;
  isGeneratingRefInfo: boolean;
  setShowRefForm: (v: boolean) => void;
}

export const ReferenceInputForm: React.FC<ReferenceInputFormProps> = ({
  theme,
  refFormInfo,
  setRefFormInfo,
  availableOptions,
  handleAddReference,
  isGeneratingRefInfo,
  setShowRefForm,
}) => {
  const [openMenus, setOpenMenus] = useState<{[key: number]: boolean}>({});
  const [showCustomInputs, setShowCustomInputs] = useState<{[key: number]: boolean}>({});

  const toggleTeori = (index: number, opt: string) => {
    const newArr = [...refFormInfo];
    const currentList = newArr[index].teori.split(',').map((t: string) => t.trim()).filter(Boolean);
    if (currentList.includes(opt)) {
        newArr[index].teori = currentList.filter(v => v !== opt).join(', ');
    } else {
        currentList.push(opt);
        newArr[index].teori = currentList.join(', ');
    }
    setRefFormInfo(newArr);
    setOpenMenus(prev => ({...prev, [index]: false})); // Auto-close
  };

  const selectCustom = (index: number) => {
    setShowCustomInputs(prev => ({...prev, [index]: true}));
    setOpenMenus(prev => ({...prev, [index]: false}));
  };

  const updateItem = (index: number, field: string, value: string) => {
    const newArr = [...refFormInfo];
    newArr[index][field] = value;
    setRefFormInfo(newArr);
  };

  const addItem = () => {
    setRefFormInfo([...refFormInfo, { link: '', abstrak: '', teori: '' }]);
  };

  const removeItem = (index: number) => {
    if (refFormInfo.length === 1) return;
    const newArr = refFormInfo.filter((_, i) => i !== index);
    setRefFormInfo(newArr);
  };

  const isFormValid = refFormInfo.some(info => info.link || info.abstrak || info.teori.trim());

  useEffect(() => {
    // If there is predefined theory that is not in availableOptions, we show custom input
    const initialShows: {[key: number]: boolean} = {};
    refFormInfo.forEach((info, idx) => {
        const theories = info.teori.split(',').map((t: string) => t.trim()).filter(Boolean);
        const hasCustom = theories.some(t => !availableOptions.includes(t));
        if (hasCustom || showCustomInputs[idx]) {
            initialShows[idx] = true;
        }
    });
    if (Object.keys(initialShows).length > Object.keys(showCustomInputs).length) {
        setShowCustomInputs(prev => ({...prev, ...initialShows}));
    }
  }, [refFormInfo, availableOptions]);

  return (
    <div className={`mt-2 mb-3 p-4 py-3.5 rounded-xl border space-y-4 ${theme === 'dark' ? 'bg-[#1e293b] border-white/10' : 'bg-[#FCFCFC] border-slate-100/80 shadow-[0_2px_10px_rgb(0,0,0,0.02)]'}`}>
        <div className="flex justify-between items-center mb-1">
            <h4 className={`text-[12.5px] font-semibold uppercase ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Form Input Referensi Spesifik</h4>
            <button onClick={() => setShowRefForm(false)} className="text-slate-400 hover:text-red-500 transition-colors">
                <X size={14} />
            </button>
        </div>
        
        {refFormInfo.map((info, idx) => {
            const currentTeoriList = info.teori.split(',').map((t: string) => t.trim()).filter(Boolean);
            
            return (
                <div key={idx} className={`relative p-3 rounded-xl border ${theme === 'dark' ? 'bg-[#2c2c2e]/50 border-white/5' : 'bg-white border-slate-100/80'} space-y-3 ${isGeneratingRefInfo && idx === 0 ? 'opacity-50' : ''}`}>
                    {refFormInfo.length > 1 && !isGeneratingRefInfo && (
                        <button 
                            type="button" 
                            onClick={() => removeItem(idx)}
                            className="absolute xl:top-2 md:-top-2 top-2 right-2 text-slate-400 hover:text-red-500 bg-white dark:bg-[#2c2c2e] rounded-md p-1 z-10"
                            title="Hapus referensi ini"
                        >
                            <Trash2 size={14} />
                        </button>
                    )}
                    
                    <div className="space-y-1.5 pt-1">
                        <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Link Sumber {idx + 1} (Opsional)</label>
                        <input 
                            type="text" 
                            placeholder="https://"
                            value={info.link}
                            onChange={(e) => updateItem(idx, 'link', e.target.value)}
                            onBlur={(e) => updateItem(idx, 'link', e.target.value.replace(/^DOI:\s*/i, ''))}
                            className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none focus:ring-2 ${
                                theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white focus:border-blue-500/50 focus:ring-blue-500/30' : 'bg-[#FCFCFC] border-slate-100/80 text-slate-800 focus:border-blue-400 focus:ring-blue-400/20'
                            }`}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Abstrak / Insight Utama (Opsional)</label>
                        <textarea 
                            rows={2}
                            placeholder="Tempel abstrak jurnal..."
                            value={info.abstrak}
                            onChange={(e) => updateItem(idx, 'abstrak', e.target.value)}
                            className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none focus:ring-2 resize-y ${
                                theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white focus:border-blue-500/50 focus:ring-blue-500/30' : 'bg-[#FCFCFC] border-slate-100/80 text-slate-800 focus:border-blue-400 focus:ring-blue-400/20'
                            }`}
                        />
                    </div>

                    <div className="space-y-2 relative">
                        <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Mendukung Variabel/Teori Apa?</label>
                        <button
                            type="button"
                            onClick={() => setOpenMenus(prev => ({...prev, [idx]: !prev[idx]}))}
                            className={`w-full p-2.5 text-xs rounded-xl border flex justify-between items-center transition-colors ${
                                theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 text-white' : 'bg-[#FCFCFC] border-slate-100/80 text-slate-800'
                            }`}
                        >
                            <span className="truncate flex-1 text-left">
                                {currentTeoriList.length > 0 ? currentTeoriList.join(', ') : 'Pilih Variabel/Teori...'}
                            </span>
                            <ChevronDown size={14} className={`ml-2 transition-transform ${openMenus[idx] ? 'rotate-180' : ''}`} />
                        </button>

                        {openMenus[idx] && (
                            <div className={`absolute z-20 w-full mt-1 rounded-xl border shadow-xl max-h-48 overflow-y-auto ${
                                theme === 'dark' ? 'bg-[#2c2c2e] border-white/5' : 'bg-white border-slate-100/80'
                            }`}>
                                <div className="p-1">
                                    {availableOptions.map((opt) => {
                                        if (typeof opt !== 'string') return null;
                                        const isSelected = currentTeoriList.includes(opt);
                                        return (
                                            <button
                                                key={opt}
                                                type="button"
                                                onClick={() => toggleTeori(idx, opt)}
                                                className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors ${
                                                    isSelected
                                                        ? (theme === 'dark' ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-50 text-blue-600')
                                                        : (theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-700')
                                                }`}
                                            >
                                                <span>{opt}</span>
                                                {isSelected && <Check size={14} className="flex-shrink-0" />}
                                            </button>
                                        );
                                    })}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => selectCustom(idx)}
                                    className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors border-t border-slate-100/80 dark:border-white/5 mt-1 ${theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-700'}`}
                                >
                                    <span>Custom</span>
                                    {showCustomInputs[idx] && <Check size={14} className="flex-shrink-0" />}
                                </button>
                            </div>
                        )}
                        
                        {showCustomInputs[idx] && (
                            <input 
                                type="text" 
                                placeholder="Custom text (pisahkan dengan koma)"
                                value={info.teori}
                                onChange={(e) => updateItem(idx, 'teori', e.target.value)}
                                className={`w-full p-2 text-xs rounded-lg border focus:outline-none focus:ring-1 mt-2.5 ${
                                    theme === 'dark' ? 'bg-[#1c1c1e] border-white/5 text-white focus:border-blue-500/50' : 'bg-white border-slate-300 text-slate-800 focus:border-blue-400'
                                }`}
                            />
                        )}
                    </div>
                </div>
            );
        })}

        <div className="flex gap-2 justify-between items-center pt-2">
            <button
                type="button"
                onClick={addItem}
                disabled={isGeneratingRefInfo}
                className={`flex gap-1 items-center px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    theme === 'dark' ? 'bg-[#2c2c2e] text-slate-300 hover:bg-slate-700 disabled:opacity-50' : 'bg-slate-200 text-slate-700 hover:bg-slate-300 disabled:opacity-50'
                }`}
            >
                <Plus size={14} /> Tambah Form
            </button>
            <button
                onClick={handleAddReference}
                disabled={isGeneratingRefInfo || !isFormValid}
                className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center justify-center transition-all ${
                theme === 'dark'
                    ? 'bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-[0_2px_10px_rgb(0,0,0,0.02)] disabled:opacity-50 disabled:hover:bg-blue-600'
                }`}
            >
                {isGeneratingRefInfo ? (
                <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Memproses {refFormInfo.length} Form...
                </>
                ) : 'Buat Jadi Referensi'}
            </button>
        </div>
    </div>
  );
};
