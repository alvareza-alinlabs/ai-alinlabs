import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function Hero({ data }: { data: any }) {
  if (!data) return null;
  return (
    <section className="relative pt-28 pb-12 sm:pt-36 sm:pb-16 lg:pb-24 lg:pt-40 overflow-hidden bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          <div className="max-w-2xl">
            <span className="inline-block py-1.5 px-4 rounded-full bg-primary-100 text-primary-700 text-xs font-bold tracking-wider uppercase mb-6 shadow-sm border border-primary-200">
              {data.badge}
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-6">
              {data.title} <span className="text-primary-600 block sm:inline">{data.highlight}</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 mb-10 max-w-lg leading-relaxed">
              {data.description}
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="#koleksi" className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-primary-600 rounded-full shadow-[0_8px_20px_rgba(7,110,249,0.3)] hover:bg-primary-700 hover:shadow-[0_10px_25px_rgba(7,110,249,0.4)] transition-all hover:-translate-y-0.5">
                {data.ctaPrimary}
                <ArrowRight className="ml-2 w-5 h-5" />
              </a>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="aspect-[4/5] sm:aspect-square lg:aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl relative">
              <div className="absolute inset-0 bg-slate-900/10 mix-blend-multiply z-10"></div>
              <img
                src={data.image}
                alt="Hero Highlight"
                className="w-full h-full object-cover object-center"
              />
            </div>
            {/* Decorative blob */}
            <div className="absolute -z-10 -bottom-10 -right-10 w-64 h-64 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
            <div className="absolute -z-10 -top-10 -left-10 w-64 h-64 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
