import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const MarketingBanner: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const banners = [
    '/gambar/banner1.webp',
    '/gambar/banner2.webp',
    '/gambar/banner3.webp'
  ];

  useEffect(() => {
    // Show only once per user after the first click
    const hasSeenBanner = localStorage.getItem('alinlabs_banner_shown');
    
    if (!hasSeenBanner) {
      const handleFirstClick = () => {
        setIsOpen(true);
        localStorage.setItem('alinlabs_banner_shown', 'true');
        document.removeEventListener('click', handleFirstClick, true);
      };

      // Add a capturing click listener to detect the first interaction
      document.addEventListener('click', handleFirstClick, true);

      return () => {
        document.removeEventListener('click', handleFirstClick, true);
      };
    }
  }, []);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentSlide < banners.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      setIsOpen(false);
    }
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-sm sm:max-w-md aspect-[4/5] bg-transparent rounded-2xl overflow-hidden cursor-pointer shadow-2xl"
            onClick={handleNext}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={currentSlide}
                src={banners[currentSlide]}
                alt={`Promotion Banner ${currentSlide + 1}`}
                className="w-full h-full object-cover"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://placehold.co/800x1000/076EF9/FFFFFF?text=Banner+${currentSlide + 1}`;
                }}
              />
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
