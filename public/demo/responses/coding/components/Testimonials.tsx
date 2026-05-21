import React from 'react';
import { Search, ShoppingBag, CreditCard, Truck } from 'lucide-react';
import data from '../data.json';

const iconMap: Record<string, any> = { Search, ShoppingBag, CreditCard, Truck };

export default function Testimonials() {
  const steps = data.transactionSteps || [];
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl mb-4">Cara Mudah Berbelanja</h2>
          <p className="text-lg text-slate-500">Ikuti langkah sederhana berikut untuk mendapatkan koleksi fashion impianmu tanpa ribet.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          <div className="hidden lg:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-slate-100 z-0"></div>
          {steps.map((step: any, idx: number) => {
            const Icon = iconMap[step.icon] || Truck;
            return (
              <div key={idx} className="relative z-10 flex flex-col items-center text-center group">
                <div className="w-24 h-24 rounded-full bg-white shadow-xl border border-slate-100 flex items-center justify-center mb-6 relative group-hover:scale-105 transition-transform duration-300">
                  <div className="w-16 h-16 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center">
                    <Icon size={32} strokeWidth={1.5} />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center border-4 border-white shadow-sm">
                    {step.step}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed max-w-[200px]">{step.description}</p>
              </div>
            );
          })}
        </div>

        {/* CTA Banner */}
        <div className="mt-24 rounded-[2.5rem] bg-slate-900 overflow-hidden relative shadow-2xl">
          <div className="absolute inset-0 bg-primary-600/20 md:bg-transparent"></div>
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-primary-600 blur-3xl opacity-30 mix-blend-screen"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-72 h-72 rounded-full bg-emerald-600 blur-3xl opacity-20 mix-blend-screen"></div>
          
          <div className="relative z-10 px-6 py-16 sm:px-12 sm:py-20 md:flex md:items-center md:justify-between max-w-5xl mx-auto">
            <div className="text-center md:text-left mb-8 md:mb-0">
              <h2 className="text-3xl font-extrabold tracking-tight text-white mb-4">Mulai Tampil Beda Hari Ini.</h2>
              <p className="text-slate-300 text-lg max-w-lg">Bergabunglah dengan ribuan pelanggan lain yang telah menemukan gaya unik mereka bersama kami.</p>
            </div>
            <div className="flex justify-center md:justify-end shrink-0">
              <button className="bg-white text-slate-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-slate-50 hover:scale-105 transition-all shadow-[0_0_40px_rgba(255,255,255,0.3)]">
                Belanja Sekarang
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
