import React from 'react';
import { ShoppingCart } from 'lucide-react';

export default function Products({ data, onAdd }: { data: any[], onAdd: () => void }) {
  if (!data) return null;
  return (
    <section id="koleksi" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl text-balance">
              Koleksi Terbaik Kami
            </h2>
            <p className="mt-4 text-lg text-slate-500">
              Pilihan gaya premium untuk melengkapi keseharian Anda.
            </p>
          </div>
          <button className="text-sm font-semibold text-primary-600 hover:text-primary-700">Lihat Semua Koleksi &rarr;</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {data.map((product) => (
            <div key={product.id} className="group relative flex flex-col bg-transparent">
              <div className="aspect-[4/5] bg-slate-200 rounded-3xl overflow-hidden relative mb-6 shadow-sm border border-slate-200/50">
                {product.isNew && (
                  <div className="absolute top-4 left-4 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-full z-10">
                    Baru
                  </div>
                )}
                {product.discount && (
                  <div className="absolute top-4 right-4 bg-primary-600 text-white text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-full z-10 shadow-sm">
                    {product.discount}
                  </div>
                )}
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                
                {/* Add to cart overlay on hover */}
                <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 transform translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-out z-20">
                  <button 
                    onClick={onAdd}
                    className="w-full flex items-center justify-center gap-2 bg-white/95 backdrop-blur-md text-slate-900 font-bold py-3.5 px-4 rounded-2xl shadow-[0_8px_20px_rgb(0,0,0,0.1)] hover:bg-primary-600 hover:text-white transition-colors"
                  >
                    <ShoppingCart size={18} /> Tambah ke Tas
                  </button>
                </div>
              </div>
              <div className="flex-1 flex flex-col px-1">
                <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-primary-600 transition-colors">
                  {product.name}
                </h3>
                <p className="text-sm text-slate-500 mb-3">{product.category}</p>
                <div className="mt-auto flex items-baseline gap-2">
                  <p className="text-lg font-black text-slate-900">{product.price}</p>
                  {product.oldPrice && (
                    <p className="text-sm font-medium text-slate-400 line-through">{product.oldPrice}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
