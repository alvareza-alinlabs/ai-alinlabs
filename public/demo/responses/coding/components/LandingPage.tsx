import React from 'react';
import Hero from './Hero';
import Features from './Features';
import Products from './Products';
import Promo from './Promo';
import Testimonials from './Testimonials';
import data from '../data.json';

export default function LandingPage() {
  const handleAddToCart = () => {
    // Dummy cart function for UI
  };

  return (
    <main className="w-full relative">
      <Hero data={data.hero} />
      <Features />
      <Promo data={data.promo} />
      <Products data={data.products} onAdd={handleAddToCart} />
      <Testimonials />
    </main>
  );
}
