import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Globe2, Lightbulb, Rocket, ShieldCheck, Heart, Users, Phone, Mail, MessageCircle } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose, theme }) => {
  const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches;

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
              <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 flex-shrink-0 backdrop-blur-xl bg-inherit border-b border-inherit">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                    <Globe2 size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">Tentang Kami</h2>
                    <p className={`text-[13px] font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                      Mengenal AlinLabs Indonesia
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className={`p-2 rounded-full transition-colors ${
                    theme === 'dark' ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white' : 'bg-[#F9FBFF] hover:bg-slate-100 text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth" style={{ overscrollBehavior: 'contain' }}>
                <section className="text-center space-y-4 pb-2">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/20 mb-2">
                    <img src="/gambar/logo-icon.png" alt="Logo" className="w-12 h-12 object-contain brightness-0 invert" />
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight">AlinLabs Indonesia</h3>
                  <p className={`text-[15px] leading-relaxed max-w-xl mx-auto ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                    Entitas riset dan pengembangan teknologi Kecerdasan Buatan (AI) terkemuka yang didedikasikan untuk membangun ekosistem digital yang cerdas dan efisien. Kami hadir untuk mentransformasi cara kerja akademisi, profesional, korporasi, hingga UMKM.
                  </p>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={`p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-[#fbfbfd]'}`}>
                    <Rocket className={`w-8 h-8 mb-4 ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`} />
                    <h4 className="text-[17px] font-semibold mb-2">Visi Kami</h4>
                    <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                      Mendemokratisasi akses terhadap teknologi AI tingkat lanjut. Kami percaya bahwa setiap individu dan organisasi berhak atas teknologi super cerdas untuk memecahkan masalah kompleks dan meningkatkan efisiensi.
                    </p>
                  </div>
                  <div className={`p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-[#fbfbfd]'}`}>
                    <Lightbulb className={`w-8 h-8 mb-4 ${theme === 'dark' ? 'text-amber-400' : 'text-amber-600'}`} />
                    <h4 className="text-[17px] font-semibold mb-2">Misi Utama</h4>
                    <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                      Mengembangkan model AI kontekstual, menggabungkan solusi perangkat lunak mutakhir dengan pendekatan humanis, dan menjadi katalis akselerasi bagi UMKM lokal.
                    </p>
                  </div>
                </div>

                <section>
                  <h4 className="text-[17px] font-semibold mb-4 flex items-center gap-2">
                    <ShieldCheck className={theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'} size={20} />
                    Tentang Platform Ini
                  </h4>
                  <div className={`p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-[#fbfbfd]'}`}>
                    <p className={`text-[14.5px] leading-relaxed ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                      Platform yang sedang Anda gunakan saat ini merupakan implementasi terintegrasi dari kapabilitas sistem yang dibangun oleh AlinLabs. Dirancang khusus untuk memfasilitasi kebutuhan penulisan, analisis, pemecahan masalah teknis, hingga pengolahan data visual melalui kanvas pintar. Berbekal arsitektur pemrosesan lokal dan enkripsi memori yang tangguh, privasi data pengguna selalu menjadi prioritas kami.
                    </p>
                  </div>
                </section>

                <section>
                  <h4 className="text-[17px] font-semibold mb-4 flex items-center gap-2">
                    <Users className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} size={20} />
                    Tim Inti
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-[#2c2c2e] border-white/5' : 'bg-[#fbfbfd] border-slate-100'}`}>
                      <h5 className="font-semibold text-[15px] mb-1">Alvareza H. Pratama</h5>
                      <p className={`text-[13px] ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>Founder & CEO</p>
                    </div>
                    <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-[#2c2c2e] border-white/5' : 'bg-[#fbfbfd] border-slate-100'}`}>
                      <h5 className="font-semibold text-[15px] mb-1">Mela Melati Aprilia</h5>
                      <p className={`text-[13px] ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>Co-Founder & COO</p>
                    </div>
                  </div>
                </section>

                <section>
                  <h4 className="text-[17px] font-semibold mb-4 flex items-center gap-2">
                    <MessageCircle className={theme === 'dark' ? 'text-purple-400' : 'text-purple-600'} size={20} />
                    Hubungi Kami
                  </h4>
                  <div className={`p-5 rounded-2xl flex flex-col gap-3 ${theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-[#fbfbfd]'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${theme === 'dark' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
                        <MessageCircle size={16} />
                      </div>
                      <div>
                        <p className={`text-[12px] font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>WhatsApp</p>
                        <p className={`text-[14px] font-medium ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>081-80-70000-54</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${theme === 'dark' ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                        <Phone size={16} />
                      </div>
                      <div>
                        <p className={`text-[12px] font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Telepon</p>
                        <p className={`text-[14px] font-medium ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>081-8080-333-01</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${theme === 'dark' ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-100 text-amber-600'}`}>
                        <Mail size={16} />
                      </div>
                      <div>
                        <p className={`text-[12px] font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Email</p>
                        <p className={`text-[14px] font-medium ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>office.alincorporation@gmail.com</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${theme === 'dark' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                        <Globe2 size={16} />
                      </div>
                      <div>
                        <p className={`text-[12px] font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Website Utama</p>
                        <a href="https://www.alinlabs.biz.id" target="_blank" rel="noopener noreferrer" className={`text-[14px] font-medium hover:underline ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>www.alinlabs.biz.id</a>
                      </div>
                    </div>
                  </div>
                </section>
                
                <div className={`text-center pt-4 pb-2 border-t ${theme === 'dark' ? 'border-white/5' : 'border-slate-100'}`}>
                  <p className={`text-[13px] flex items-center justify-center gap-1.5 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                    Dibuat dengan <Heart size={14} className="text-red-500 fill-red-500" /> di Indonesia
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
