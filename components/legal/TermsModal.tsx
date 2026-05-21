import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Scale, FileSignature, AlertOctagon, UserX, AlertTriangle } from 'lucide-react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
}

export const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose, theme }) => {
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
              <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 flex-shrink-0 backdrop-blur-xl bg-inherit border-b border-inherit">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                    <Scale size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">Syarat & Ketentuan</h2>
                    <p className={`text-[13px] font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                      Ikatan Penggunaan Platform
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

              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 scroll-smooth" style={{ overscrollBehavior: 'contain' }}>
                <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-[#2c2c2e] border-white/5' : 'bg-[#fbfbfd] border-slate-100'}`}>
                   <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                     Selamat datang di platform inkubasi intelektual AI dari AlinLabs Indonesia. Dengan mengakses, menyalin tautan, atau mendeploy (*hosting*) layanan ini, Anda secara seketika (*ipso facto*) terikat pada Syarat & Ketentuan (Terms of Service) yang bersifat imperatif. Regulasi ini diharmonisasikan secara ketat di bawah yurisdiksi <strong>Undang-Undang Republik Indonesia No. 11 Tahun 2008 Tentang Informasi dan Transaksi Elektronik (UU ITE)</strong> sebagaimana telah diubah oleh UU No. 19 Tahun 2016, <strong>Kitab Undang-Undang Hukum Pidana (KUHP)</strong>, serta konvensi siber global.
                   </p>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 mt-0.5">
                      <div className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-blue-500/10' : 'bg-blue-50'}`}>
                        <FileSignature className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} size={18} />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[16px] font-semibold mb-1">1. Sifat Layanan & *Non-Liability Clause*</h4>
                      <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        Layanan kecerdasan buatan (*AI inference*) disediakan "SEBAGAIMANA ADANYA" (*as is*) tanpa jaminan akurasi empiris, kelayakan medis, validitas hukum, maupun akurasi finansial. AlinLabs membebaskan diri (*disclaimer of liability*) dari segala tuntutan perdata maupun pidana atas cacat logika (*hallucination*), kesalahan material, atau kerugian berwatan immaterial yang dialami *End-User* akibat pengambilan keputusan berbasis output sintetik ini.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 mt-0.5">
                      <div className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-emerald-500/10' : 'bg-emerald-50'}`}>
                        <AlertOctagon className={theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'} size={18} />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[16px] font-semibold mb-1">2. Hak Kekayaan Intelektual (HAKI)</h4>
                      <div className={`text-[14px] leading-relaxed space-y-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        <p><strong>Aset Pengelola:</strong> Hak Cipta atas antarmuka (*UI/UX*), topologi infrastruktur, *algorithm routing*, dan rekayasa prompt sistem (*system prompts*) mutlak dikuasai oleh AlinLabs. Dilarang keras melakukan manipulasi arsitektur, *reverse engineering*, atau menyebarkan *source code* komersial tanpa izin tertulis (Lisensi Eksklusif).</p>
                        <p><strong>Aset Pengguna:</strong> Entitas Anda mempertahankan klaim penuh atas kekayaan intelektual (IP) dari *user prompt* dan hasil *output* akhir yang divalidasi, selama tidak mengintervensi hak paten pihak eksternal.</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 mt-0.5">
                      <div className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-rose-500/10' : 'bg-rose-50'}`}>
                        <UserX className={theme === 'dark' ? 'text-rose-400' : 'text-rose-600'} size={18} />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[16px] font-semibold mb-1">3. Restrospeksi Tindakan Siber (Cybercrime Restraints)</h4>
                      <p className={`text-[14px] leading-relaxed mb-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Anda <strong>DILARANG MUTLAK</strong> menggunakan instrumentasi AI ini untuk:</p>
                      <ul className={`list-disc pl-4 text-[14px] leading-relaxed space-y-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        <li>Mengotomatisasi penyebaran disinformasi, kampanye hitam (*black campaign*), rekayasa sosial ekstrim, atau doktrin separatisme.</li>
                        <li>Memproduksi muatan yang melanggar Pasal 27-29 UU ITE (Kesusilaan, Perjudian, Pencemaran Nama Baik, Pemerasan, Ujaran Kebencian / SARA).</li>
                        <li>Melancarkan <em>Prompt Injection, Jailbreaking</em>, eksfiltrasi instruksi *back-end*, atau mendisrupsi stabilitas *Application Programming Interface (API)*.</li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 mt-0.5">
                      <div className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-amber-500/10' : 'bg-amber-50'}`}>
                        <AlertTriangle className={theme === 'dark' ? 'text-amber-400' : 'text-amber-600'} size={18} />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[16px] font-semibold mb-1">4. Terminasi & Pencabutan Lisensi Sepihak</h4>
                      <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        AlinLabs memiliki supremasi absolut untuk mengakhiri, menangguhkan, atau memblokir akses entitas jaringan Anda apabila sistem keamanan siber kami (Heuristic IDS) mendeteksi anomali transmisi atau aktivitas *malicious* berskala tinggi yang mengancam *SLA (Service Level Agreement)*, tanpa obligasi *refund* atau somasi terdahulu.
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
