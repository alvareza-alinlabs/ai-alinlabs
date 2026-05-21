import React from 'react';
import { Download } from 'lucide-react';
import { toPng } from 'html-to-image';
import { generateFileName, downloadFileAs } from '../../lib/utils';

interface MathDownloadWrapperProps {
  theme: string;
  className?: string;
  children: React.ReactNode;
}

export const MathDownloadWrapper: React.FC<MathDownloadWrapperProps> = ({ theme, className, children }) => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!containerRef.current) return;
    
    // We want to download the actual math content, not the wrapper with the button
    const mathContent = containerRef.current.querySelector('.math-content-to-download') as HTMLElement;
    if (!mathContent) return;

    try {
      const dataUrl = await toPng(mathContent, {
        pixelRatio: 2,
        backgroundColor: 'transparent',
        filter: (n) => n.tagName !== 'BUTTON'
      });
      const filename = generateFileName('Rumus', 'Statistik', 'png');
      await downloadFileAs(filename, dataUrl, 'image/png');
    } catch (error) {
      console.error('Failed to generate math image', error);
      // Fallback
      try {
        const dataUrl = await toPng(mathContent, {
          pixelRatio: 2,
          backgroundColor: '#ffffff',
          filter: (n) => n.tagName !== 'BUTTON'
        });
        const filename = generateFileName('Rumus', 'Statistik', 'png');
        await downloadFileAs(filename, dataUrl, 'image/png');
      } catch (err) {
        console.error('Fallback download failed', err);
      }
    }
  };

  return (
    <div className={`my-6 flex justify-center py-4 px-6 overflow-x-auto rounded-lg group relative ${theme === 'dark' ? 'bg-[#2c2c2e] text-indigo-200' : 'bg-[#FCFCFC] text-indigo-800'}`} ref={containerRef}>
      
      <div className={`math-content-to-download p-4 w-fit min-w-min mx-auto ${className || ''}`}>
        {children}
      </div>

      <button 
        onClick={handleDownload}
        title="Download Rumus (PNG)"
        className={`absolute top-2 right-2 p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity ${
          theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-200 hover:bg-slate-300'
        }`}
      >
        <Download size={16} />
      </button>
    </div>
  );
};
