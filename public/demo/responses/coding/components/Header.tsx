import React from 'react';
import { Search, ShoppingBag } from 'lucide-react';

export default function Header() {
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const elem = document.getElementById(targetId);
    if (elem) elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="fixed top-0 z-50 w-full p-4 pointer-events-none">
      <div className="max-w-3xl mx-auto pointer-events-auto">
        <div className="bg-white/80 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-slate-100/50 rounded-full py-3 px-6 flex items-center justify-between transition-all duration-300 hover:bg-white">
          <div className="flex items-center space-x-3 w-full">
            <Search className="w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Cari koleksi atau kategori..." 
              className="bg-transparent border-none outline-none text-sm w-full font-medium placeholder:text-slate-400 text-slate-700"
            />
          </div>
          <div className="flex items-center space-x-6 ml-4 border-l border-slate-200 pl-4">
            <a href="#kategori" onClick={(e) => handleScroll(e, 'kategori')} className="text-sm font-semibold text-slate-500 hover:text-primary-600 transition-colors whitespace-nowrap hidden sm:block">Kategori</a>
            <a href="#koleksi" onClick={(e) => handleScroll(e, 'koleksi')} className="text-sm font-semibold text-slate-500 hover:text-primary-600 transition-colors whitespace-nowrap hidden sm:block">Koleksi</a>
            <button className="text-slate-700 hover:text-primary-600 transition-colors relative">
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-1.5 -right-1.5 bg-primary-600 text-white text-[10px] rounded-full h-[18px] w-[18px] flex items-center justify-center font-bold">2</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
