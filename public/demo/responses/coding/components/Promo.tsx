import React from 'react';
import { Tag } from 'lucide-react';

export default function Promo({ data }: { data: any }) {
  if (!data) return null;
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-primary-600">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-primary-500 opacity-50 blur-3xl mix-blend-screen pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-primary-700 opacity-50 blur-3xl mix-blend-multiply pointer-events-none"></div>
        
        <div className="relative z-10 px-8 py-16 sm:px-16 sm:py-20 md:flex md:items-center md:justify-between">
          <div className="max-w-2xl text-center md:text-left">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl mb-4">
              {data.title}
            </h2>
            <p className="text-xl sm:text-2xl font-bold text-primary-200 mb-6">{data.subtitle}</p>
            <p className="text-base sm:text-lg text-primary-100/90 leading-relaxed max-w-xl mx-auto md:mx-0">
              {data.description}
            </p>
          </div>
          
          <div className="mt-10 md:mt-0 flex shrink-0 items-center justify-center">
            <div className="bg-white p-2 rounded-2xl shadow-xl transform rotate-2 hover:rotate-0 transition-transform duration-300">
              <div className="border border-dashed border-primary-200 rounded-xl p-6 px-10 text-center bg-primary-50">
                <span className="flex items-center justify-center gap-2 text-primary-700 text-sm font-bold uppercase tracking-widest mb-2">
                  <Tag className="w-4 h-4" /> Kode Promo
                </span>
                <span className="block text-3xl sm:text-4xl font-black text-slate-900 tracking-wider">
                  {data.code}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
