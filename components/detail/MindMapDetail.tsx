import React, { useState } from 'react';
import { X, Save, Copy, Check, Download, ZoomIn, ZoomOut, ArrowLeft, Network, Sparkles } from 'lucide-react';
import { MindMapRenderer } from '../MindMapRenderer';
import { HeaderDetail } from './HeaderDetail';
import * as htmlToImage from 'html-to-image';
import { Prompter } from './Prompter';
import { generateFileName, encodeAlinlabsData, downloadFileAs } from '../../lib/utils';

interface MindMapDetailProps {
  content: string;
  onClose: () => void;
  theme: 'dark' | 'light';
  onUpdateContent?: (newContent: string) => void;
}

type LayoutType = 'horizontal' | 'vertical' | 'radial' | 'cluster-horizontal' | 'cluster-vertical';

export const MindMapDetail: React.FC<MindMapDetailProps> = ({ content, onClose, theme, onUpdateContent }) => {
  const [showAIEditor, setShowAIEditor] = useState(false);
  const [editableContent, setEditableContent] = useState(content);
  const [viewMode, setViewMode] = useState<'canvas' | 'table'>('canvas');
  const [layout, setLayout] = useState<LayoutType>('horizontal');

  const handleContentUpdate = (newContent: string) => {
    setEditableContent(newContent);
    if (onUpdateContent) {
      onUpdateContent(newContent);
    }
  };

  const parsedData = (() => {
    try {
      const jsonMatch = editableContent.match(/```json\s*(\{[\s\S]*?\})\s*```/);
      if (jsonMatch) return JSON.parse(jsonMatch[1]);
      const cleanJson = editableContent.substring(editableContent.indexOf('{'), editableContent.lastIndexOf('}') + 1);
      if (cleanJson) return JSON.parse(cleanJson);
    } catch { return null; }
    return null;
  })();
  
  const title = parsedData?.name || 'Mind Map';

  const handleDownloadImage = async () => {
      const element = document.getElementById('mindmap-canvas');
      if (element) {
          try {
              const dataUrl = await htmlToImage.toPng(element, { 
                  pixelRatio: 2, 
                  backgroundColor: 'transparent',
                  filter: (n) => n.tagName !== 'LINK'
              });
              const filename = generateFileName('MindMap', title, 'png');
              await downloadFileAs(filename, dataUrl, 'image/png');
          } catch (error) {
              console.error('Failed to generate image', error);
          }
      }
  };

  const handleExportJson = async () => {
    const exportData = {
      format: 'mindmap',
      content: editableContent
    };
    
    // Encode data
    const encodedData = encodeAlinlabsData(exportData);
    const filename = generateFileName('MindMap', title, 'alinlabs');
    
    await downloadFileAs(filename, encodedData);
  };

  const mobileControls = (
      <div className="flex flex-col md:flex-row gap-2 md:hidden">
         <select 
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as 'canvas' | 'table')}
            className={`text-sm px-3 py-2 rounded-lg outline-none cursor-pointer font-medium border ${theme === 'dark' ? 'bg-[#1c1c1e]/50 text-slate-200 border-white/5' : 'bg-slate-100/50 text-slate-700 border-slate-100/80'}`}
         >
            <option value="canvas">Mode Grafis</option>
            <option value="table">Mode Tabel</option>
         </select>
         {viewMode === 'canvas' && (
           <select 
              value={layout} 
              onChange={(e) => setLayout(e.target.value as LayoutType)}
              className={`text-sm px-3 py-2 rounded-lg outline-none cursor-pointer font-medium border ${theme === 'dark' ? 'bg-[#1c1c1e]/50 text-slate-200 border-white/5' : 'bg-slate-100/50 text-slate-700 border-slate-100/80'}`}
           >
              <option value="horizontal">Pohon Horizontal</option>
              <option value="vertical">Pohon Vertikal</option>
              <option value="cluster-horizontal">Kluster Horizontal</option>
              <option value="cluster-vertical">Kluster Vertikal</option>
              <option value="radial">Gaya Radial</option>
           </select>
         )}
      </div>
  );

  return (
    <div className={`fixed inset-0 z-50 flex flex-col animate-in fade-in zoom-in-95 duration-300 ${
      theme === 'dark' ? 'bg-[#0f172a]' : 'bg-[#FCFCFC]'
    }`}>
      {/* HEADER */}
      <HeaderDetail
         theme={theme}
         title="Visualisasi Mind Map"
         icon={Network}
         onClose={onClose}
         subtitle="Klik tombol download untuk menyimpan hasil mind map."
         showDownloadPng={true}
         onDownloadPng={handleDownloadImage}
         showRevisi={true}
         isRevisiOpen={showAIEditor}
         onRevisiToggle={() => setShowAIEditor(!showAIEditor)}
         showExportJson={true}
         onExportJson={handleExportJson}
         documentContext={editableContent}
         middleContent={mobileControls}
      />

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
          {/* CONTENT */}
          <div className={`flex-1 relative ${showAIEditor ? 'md:pr-[400px]' : ''}`}>
               <div id="mindmap-canvas" className="w-full h-full p-0 md:p-6 pb-20 md:pb-6">
                   <MindMapRenderer 
                      content={editableContent} 
                      theme={theme} 
                      onChange={handleContentUpdate}
                      viewMode={viewMode}
                      onViewModeChange={setViewMode}
                      layout={layout}
                      onLayoutChange={setLayout}
                      hideControls={true}
                   />
               </div>
          </div>

          {/* Prompter Sidebar */}
          {showAIEditor && (
              <div className={`absolute top-0 right-0 h-full animate-in slide-in-from-right-8 flex flex-col w-full md:w-80 lg:w-[400px] flex-shrink-0 border-l shadow-2xl z-20 transition-all duration-300 ${
                  theme === 'dark' ? 'border-white/10 bg-[#1c1c1e]' : 'border-slate-100 bg-white/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]'
              }`}>
                <div className="sticky top-0 p-4 border-b z-10 backdrop-blur-md flex justify-between items-center" style={{ backgroundColor: theme === 'dark' ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)' }}>
                   <div className="flex items-center gap-2">
                      <Sparkles size={16} className={`animate-pulse ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`} />
                      <h3 className="font-semibold text-sm">Revisi AI</h3>
                   </div>
                   <button onClick={() => setShowAIEditor(false)} className={`p-1 rounded-md ${theme === 'dark' ? 'hover:bg-[#2c2c2e]' : 'hover:bg-slate-100'}`}>
                      <X size={16} />
                   </button>
                </div>
                <div className="flex-1 p-4 md:p-6 flex flex-col overflow-y-auto">
                  <Prompter 
                      show={showAIEditor}
                      theme={theme} 
                      content={editableContent} 
                      onUpdateContent={handleContentUpdate} 
                  />
                </div>
              </div>
          )}
      </div>
    </div>
  );
};
