import React from 'react';
import { Instagram, Facebook, Twitter, MapPin, Mail, Phone, ShoppingBag } from 'lucide-react';
import data from '../data.json';

export default function Footer() {
  const footerData = (data.footer || {}) as any;
  return (
    <footer id="kontak" className="bg-slate-900 text-white pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 sm:gap-8 mb-16">
          
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <ShoppingBag size={18} className="text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">Fashion<span className="text-primary-400">Ku</span></span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Mulai percaya diri dengan gaya kasual modern bersama koleksi kurasi eksklusif kami.
            </p>
            <div className="flex space-x-4 text-slate-400">
              <a href="#" className="hover:text-primary-400 transition-colors bg-slate-800 p-2 rounded-full hover:bg-slate-700"><Instagram size={18} /></a>
              <a href="#" className="hover:text-primary-400 transition-colors bg-slate-800 p-2 rounded-full hover:bg-slate-700"><Facebook size={18} /></a>
              <a href="#" className="hover:text-primary-400 transition-colors bg-slate-800 p-2 rounded-full hover:bg-slate-700"><Twitter size={18} /></a>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-bold mb-6 tracking-widest text-slate-100 uppercase">Kategori Utama</h4>
            <ul className="space-y-4 text-sm text-slate-400">
              <li><a href="#" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span> Atasan Wanita</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span> Celana & Rok</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span> Aksesoris Keren</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span> Koleksi Pria</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-sm font-bold mb-6 tracking-widest text-slate-100 uppercase">Layanan Kami</h4>
            <ul className="space-y-4 text-sm text-slate-400">
              <li><a href="#" className="hover:text-primary-400 transition-colors">Cara Pemesanan</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors">Lacak Pengiriman</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors">Kebijakan Retur</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors">Bantuan & Syarat</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-sm font-bold mb-6 tracking-widest text-slate-100 uppercase">Hubungi Kami</h4>
            <ul className="space-y-5 text-sm text-slate-400">
              <li className="flex items-start gap-3 group cursor-pointer">
                <MapPin size={18} className="text-primary-500 mt-0.5 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="leading-relaxed group-hover:text-slate-300 transition-colors">{footerData.address}</span>
              </li>
              <li className="flex items-center gap-3 group cursor-pointer">
                <Phone size={18} className="text-primary-500 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="group-hover:text-slate-300 transition-colors">{footerData.phone}</span>
              </li>
              <li className="flex items-center gap-3 group cursor-pointer">
                <Mail size={18} className="text-primary-500 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="group-hover:text-slate-300 transition-colors">{footerData.email}</span>
              </li>
            </ul>
          </div>
          
        </div>
        
        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} AlinLabs Fashion. Hak cipta dilindungi.</p>
          <div className="flex items-center gap-4 font-semibold text-slate-600">
            <span className="hover:text-slate-400 cursor-pointer transition-colors">BCA</span>
            <span className="hover:text-slate-400 cursor-pointer transition-colors">Mandiri</span>
            <span className="hover:text-slate-400 cursor-pointer transition-colors">GoPay</span>
            <span className="hover:text-slate-400 cursor-pointer transition-colors">QRIS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
