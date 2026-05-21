import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, HelpCircle, ChevronDown } from 'lucide-react';

interface FAQModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
}

const FAQS = [
  {
    q: "Apakah percakapan saya dengan platform AI ini disadap oleh orang lain?",
    a: "Tidak. Arsitektur aplikasi kami menggunakan Local Storage, yang berarti basis data sesi Anda mengendap di dalam memori peramban (browser) di laptop atau ponsel Anda sendiri. Kami tidak menyimpan histori obrolan Anda ke dalam server kami, sehingga privasi sangat terjamin."
  },
  {
    q: "Kenapa terkadang AI memberikan jawaban yang terpotong?",
    a: 'Ini biasanya disebabkan oleh limitasi token balasan dari AI atau koneksi internet yang mendadak tidak stabil. Anda bisa mengatasi hal ini dengan mengetikkan prompt singkat seperti: "Lanjutkan jawaban yang terpotong pada bagian..."'
  },
  {
    q: "Bagaimana cara saya mereset atau menghapus chat sepenuhnya?",
    a: 'Anda bisa menekan ikon "Tempat Sampah" atau "Reset Cache" pada menu konfigurasi untuk mengosongkan seluruh histori sesi percakapan Anda secara permanen. Pastikan Anda telah mengunduh (export) info penting sebelum menghapusnya.'
  },
  {
    q: "Apakah hasil dari AI ini akan terbaca plagiarisme (Turnitin)?",
    a: "Teks orisinal yang di-generate dari instruksi Anda umumnya plagiarism-free. Namun, kami sangat menyarankan agar Anda menjadikannya sebagai draft awal dan dilarang menggunakannya untuk tindak ketidakjujuran akademis. Harap sunting dan parafrase menggunakan gaya kepenulisan pemikiran Anda sendiri."
  },
  {
    q: "Apakah saya bisa menggunakan sistem Kanvas via HP?",
    a: "Ya, sistem kanvas kami responsif secara mobile-friendly. Namun, kami menyarankan resolusi layar tablet atau desktop/PC untuk tingkat keleluasaan yang jauh lebih optimal, khususnya saat menghubungkan node diagram atau bekerja pada split-screen."
  },
  {
    q: "Siapa pembuat di balik kecerdasan ini?",
    a: 'Sistem ini dibangun, diatur, dan dikembangkan secara eksklusif oleh AlinLabs Indonesia, di bawah naungan inovasi teknologi dari struktur "Pratama Group".'
  }
];

export const FAQModal: React.FC<FAQModalProps> = ({ isOpen, onClose, theme }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches;

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-md"
            onClick={onClose}
          />
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, ...(isDesktop ? { scale: 0.95, y: 20 } : { y: "100%" }) }}
              animate={{ opacity: 1, ...(isDesktop ? { scale: 1, y: 0 } : { y: 0 }) }}
              exit={{ opacity: 0, ...(isDesktop ? { scale: 0.95, y: 20 } : { y: "100%" }) }}
              transition={{ type: 'spring', damping: 30, stiffness: 300, mass: 0.8 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full sm:max-w-2xl max-h-[90vh] sm:max-h-[85vh] flex flex-col pointer-events-auto rounded-t-[2rem] sm:rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden ${
                theme === 'dark'
                  ? 'bg-[#1c1c1e] text-white border-t sm:border border-white/5'
                  : 'bg-white text-slate-800 border-t sm:border border-slate-100/80'
              }`}
            >
              <div className="sm:hidden w-full flex justify-center pt-3 pb-1 bg-inherit">
                 <div className={`w-12 h-1.5 rounded-full ${theme === 'dark' ? 'bg-white/20' : 'bg-slate-300'}`}></div>
              </div>
              {/* Header */}
              <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 flex-shrink-0 backdrop-blur-xl bg-inherit border-b border-inherit">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-50 text-amber-600'}`}>
                    <HelpCircle size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">FAQ</h2>
                    <p className={`text-[13px] font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                      Pertanyaan Seputar Platform
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className={`p-2 rounded-full transition-colors z-10 ${
                    theme === 'dark' ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white' : 'bg-[#F9FBFF] hover:bg-slate-100 text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 scroll-smooth" style={{ overscrollBehavior: 'contain' }}>
                {FAQS.map((faq, index) => {
                  const isOpenItem = openIndex === index;
                  return (
                    <div 
                      key={index}
                      className={`rounded-2xl transition-all duration-300 overflow-hidden ${
                        theme === 'dark' 
                          ? isOpenItem ? 'bg-[#2c2c2e] border border-white/10 shadow-lg shadow-black/20' : 'bg-[#1c1c1e] border border-white/5 hover:bg-[#252527]'
                          : isOpenItem ? 'bg-white border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)]' : 'bg-white border border-slate-100 hover:bg-[#F9FBFF]'
                      }`}
                    >
                      <button 
                        onClick={() => toggle(index)}
                        className="w-full flex items-center justify-between p-4 sm:p-5 text-left"
                      >
                        <span className={`text-[14.5px] sm:text-[15px] font-semibold pr-4 leading-snug ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                        }`}>
                          {faq.q}
                        </span>
                        <ChevronDown 
                          size={18} 
                          className={`flex-shrink-0 transition-transform duration-300 ${isOpenItem ? 'rotate-180' : ''} ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-400'
                          }`} 
                        />
                      </button>
                      
                      <AnimatePresence>
                        {isOpenItem && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                          >
                            <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0">
                              <div className={`h-px w-full mb-4 ${theme === 'dark' ? 'bg-white/5' : 'bg-slate-100'}`} />
                              <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                {faq.a}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
