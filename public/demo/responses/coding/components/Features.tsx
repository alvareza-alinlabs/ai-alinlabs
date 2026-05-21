import React from 'react';
import { Shirt, Scissors, Watch, Footprints, Briefcase, Baby, Sparkles } from 'lucide-react';
import data from '../data.json';

const iconMap: Record<string, any> = {
  Shirt,
  Dress: Scissors,
  Watch,
  Footprints,
  Briefcase,
  Baby
};

export default function Features() {
  const categories = data.categories || [];
  return (
    <section id="kategori" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Jelajahi Kategori</h2>
          <p className="mt-4 text-slate-500">Temukan fashion terbaik dari berbagai kategori pilihan kami.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((cat: any) => {
            const Icon = iconMap[cat.icon] || Sparkles;
            return (
              <div key={cat.id} className="group flex flex-col items-center justify-center p-6 bg-slate-50 rounded-2xl cursor-pointer hover:bg-primary-50 transition-colors border border-slate-100 hover:border-primary-100">
                <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-4 text-slate-700 group-hover:text-primary-600 transition-colors group-hover:scale-110">
                  <Icon size={28} strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-slate-900 text-center mb-1 group-hover:text-primary-700">{cat.name}</h3>
                <p className="text-xs text-slate-500 font-medium">{cat.itemCount}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
