import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Shield, Lock, HardDrive, Cookie, ShieldAlert, History } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose, theme }) => {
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
                  <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-rose-500/20 text-rose-400' : 'bg-rose-50 text-rose-600'}`}>
                    <Shield size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">Kebijakan Privasi</h2>
                    <p className={`text-[13px] font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                      Update: Mei 2026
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

              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scroll-smooth" style={{ overscrollBehavior: 'contain' }}>
                <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-[#2c2c2e] border-white/5' : 'bg-[#fbfbfd] border-slate-100'}`}>
                  <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                    Dalam mematuhi <strong>Undang-Undang Pelindungan Data Pribadi (UU PDP) No. 27 Tahun 2022</strong> Republik Indonesia, <strong>General Data Protection Regulation (GDPR - EU 2016/679)</strong>, serta kerangka privasi global seperti <strong>California Consumer Privacy Act (CCPA)</strong>, AlinLabs Indonesia secara tegas berkomitmen untuk melindungi kerahasiaan dan privasi dari setiap entitas pengguna platform kami. Kebijakan Privasi Siber ini mengatur tata kelola interaksi informasi dan data Anda secara mutlak, terenkripsi, dan transparan.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className={`flex gap-4 p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-[#fbfbfd]'}`}>
                    <div className="flex-shrink-0 mt-1">
                      <HardDrive className={theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'} size={20} />
                    </div>
                    <div>
                      <h4 className="text-[16px] font-semibold mb-2">1. Local-First Architecture & Kedaulatan Data</h4>
                      <div className={`text-[14px] leading-relaxed space-y-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        <p>Infrastruktur platform ini menerapkan standar <strong>Zero-Knowledge Architecture</strong> pada level basis data internal. Hal ini berarti:</p>
                        <ul className="list-disc pl-4 space-y-1">
                          <li>Secara teknis, 100% data riwayat percakapan, matriks dokumen, analitik privat, dan preferensi akun dipertukarkan dan dikunci <strong>secara eksklusif</strong> pada penyimpanan klien (IndexedDB / Local Storage) di perangkat keras pengguna.</li>
                          <li>AlinLabs <strong>TIDAK</strong> menyalin, menambang (mining), memanen (harvesting), atau mentransmisikan aset intelektual Anda ke dalam server pusat kami untuk tujuan komersial atau pelatihan kecerdasan buatan turunan. Hak milik atas memori dan vektor sesi tetap pada kedaulatan Anda selaras dengan prinsip privasi mutlak.</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className={`flex gap-4 p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-[#fbfbfd]'}`}>
                    <div className="flex-shrink-0 mt-1">
                      <Lock className={theme === 'dark' ? 'text-amber-400' : 'text-amber-600'} size={20} />
                    </div>
                    <div>
                      <h4 className="text-[16px] font-semibold mb-2">2. Transmisi Pihak Ketiga & End-to-End Encryption</h4>
                      <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        Dalam upaya menghasilkan pemrosesan bahasa alami (NLP), instruksi dan payload dikirim secara langsung dari perangkat terminal pengguna ke layanan API provider Language Model via protokol SSL/TLS terenkripsi (AES 256-bit). Kami merekomendasikan pengguna untuk melaksanakan protokol pseudo-anonimisasi (menghilangkan identitas personal sensitif seperti PIN bank, NIK, dan credential perusahaan) sebelum mentransmisikan masukan ke dalam model.
                      </p>
                    </div>
                  </div>

                  <div className={`flex gap-4 p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-[#fbfbfd]'}`}>
                    <div className="flex-shrink-0 mt-1">
                      <Cookie className={theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'} size={20} />
                    </div>
                    <div>
                      <h4 className="text-[16px] font-semibold mb-2">3. Rekam Jejak (Cookies) & Analitik Anonim</h4>
                      <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        Berpedoman pada ePrivacy Directive Eropa, platform ini membatasi penggunaan identitas lintas silang (*cross-site tracking*). Penyisipan *Cookies* murni berfungsi secara esensial pada otentikasi sesi (Session ID token) dan persistensi antarmuka pengguna, bebas dari pelacakan perangkat agresif seperti *fingerprinting* atau agregasi pasar pihak ketiga.
                      </p>
                    </div>
                  </div>
                  
                  <div className={`flex gap-4 p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-[#fbfbfd]'}`}>
                    <div className="flex-shrink-0 mt-1">
                      <History className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} size={20} />
                    </div>
                    <div>
                      <h4 className="text-[16px] font-semibold mb-2">4. Prinsip Pemusnahan Data & Mitigasi Risiko</h4>
                      <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        Mengingat paradigma Local-First, fitur dekripsi mandiri dan pelestarian data jatuh dalam koridor liabilitas *End-User* (pengguna akhir). Skema pembilasan memori (*clear cache*) secara paksa dari peramban web memicu protokol *self-destruction* di mana berkas tersebut akan terhapus tak dapat dipulihkan. Pengguna dimandatkan untuk menerapkan instrumen *Export* secara deterministik guna pencadangan persisten.
                      </p>
                    </div>
                  </div>

                  <div className={`flex gap-4 p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#2c2c2e]' : 'bg-[#fbfbfd]'}`}>
                    <div className="flex-shrink-0 mt-1">
                      <ShieldAlert className={theme === 'dark' ? 'text-rose-400' : 'text-rose-600'} size={20} />
                    </div>
                    <div>
                      <h4 className="text-[16px] font-semibold mb-2">5. Yurisdiksi Siber & Kepatuhan Hukum</h4>
                      <p className={`text-[14px] leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        Kebijakan privasi makro ini terintegrasi selaras dengan amandemen statuta regulatori, termasuk konvensi kerahasiaan data lintas benua (*cross-border data privacy*), dan instrumen siber nasional <strong>UU Informasi dan Transaksi Elektronik (ITE)</strong> pasal pelindungan privasi. Intervensi kelembagaan atas data pengguna hanya dapat dikecualikan bilamana terdapat surat perintah kehakiman yang merujuk pada penetrasi hukum formal Republik Indonesia (Sovereign Compulsion).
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
