import React, { useMemo, useEffect, useRef, useState } from 'react';
import { Network, ZoomIn, ZoomOut, Move, Hand, TableProperties } from 'lucide-react';
import * as d3 from 'd3';

export interface MindMapData {
  name: string;
  children?: MindMapData[];
  color?: string;
  borderRadius?: number;
  textColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
}

export const parseMindMap = (text: string): MindMapData | null => {
  try {
    const jsonMatch = text.match(/```json\s*(\{[\s\S]*?\})\s*```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }
    const cleanJson = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
    if (cleanJson) {
      return JSON.parse(cleanJson);
    }
  } catch (e) {
    return null;
  }
  return null;
}

export const generateMindMapContent = (originalContent: string, data: MindMapData): string => {
  const jsonStr = JSON.stringify(data, null, 2);
  const jsonMatch = originalContent.match(/```json\s*(\{[\s\S]*?\})\s*```/);
  if (jsonMatch) {
    return originalContent.replace(jsonMatch[0], "```json\n" + jsonStr + "\n```");
  }
  // fallback if no ```json block
  return "```json\n" + jsonStr + "\n```";
}

type LayoutType = 'horizontal' | 'vertical' | 'radial' | 'cluster-horizontal' | 'cluster-vertical';

interface MindMapProps {
  content: string;
  theme: 'dark' | 'light';
  onChange?: (newContent: string) => void;
  viewMode?: 'canvas' | 'table';
  onViewModeChange?: (mode: 'canvas' | 'table') => void;
  layout?: LayoutType;
  onLayoutChange?: (layout: LayoutType) => void;
  hideControls?: boolean;
}

const PopupMenuContent: React.FC<{
  activeMenu: { x: number; y: number; data: MindMapData; parentData?: MindMapData };
  setActiveMenu: (val: any) => void;
  onChange: (c: string) => void;
  content: string;
  mindMapData: MindMapData;
  theme: string;
}> = ({ activeMenu, setActiveMenu, onChange, content, mindMapData, theme }) => {
  const [mode, setMode] = useState<'menu'|'edit'|'add'|'delete'|'style'>('menu');
  const [inputValue, setInputValue] = useState('');
  const [colorValue, setColorValue] = useState(activeMenu.data.color || (theme === 'dark' ? '#1e293b' : '#ffffff'));
  const [radiusValue, setRadiusValue] = useState(activeMenu.data.borderRadius ?? 6);
  const [textColorValue, setTextColorValue] = useState(activeMenu.data.textColor || (theme === 'dark' ? '#ffffff' : '#000000'));
  
  const initialStrokeWidth = activeMenu.data.strokeWidth !== undefined ? activeMenu.data.strokeWidth : 1.5;
  const [hasBorder, setHasBorder] = useState(initialStrokeWidth > 0);
  const [borderColorValue, setBorderColorValue] = useState(activeMenu.data.strokeColor || '#3b82f6');
  const [borderWidthValue, setBorderWidthValue] = useState(initialStrokeWidth || 1.5);
  
  const [hasShadow, setHasShadow] = useState(!!activeMenu.data.shadowColor);
  const [shadowColorValue, setShadowColorValue] = useState(activeMenu.data.shadowColor || '#000000');
  const [shadowBlurValue, setShadowBlurValue] = useState(activeMenu.data.shadowBlur || 4);

  useEffect(() => {
    setColorValue(activeMenu.data.color || (theme === 'dark' ? '#1e293b' : '#ffffff'));
    setRadiusValue(activeMenu.data.borderRadius ?? 6);
    setTextColorValue(activeMenu.data.textColor || (theme === 'dark' ? '#ffffff' : '#000000'));
    const sw = activeMenu.data.strokeWidth !== undefined ? activeMenu.data.strokeWidth : 1.5;
    setHasBorder(sw > 0);
    setBorderColorValue(activeMenu.data.strokeColor || '#3b82f6');
    setBorderWidthValue(sw || 1.5);
    setHasShadow(!!activeMenu.data.shadowColor);
    setShadowColorValue(activeMenu.data.shadowColor || '#000000');
    setShadowBlurValue(activeMenu.data.shadowBlur || 4);
  }, [activeMenu, theme]);

  if (mode === 'edit') {
    return (
      <div className="flex flex-col gap-2">
         <span className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Edit Teks Node</span>
         <input 
            type="text" 
            autoFocus 
            value={inputValue} 
            onChange={e => setInputValue(e.target.value)}
            className={`w-full p-1.5 text-sm rounded border outline-none ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-300 text-black'}`}
         />
         <div className="flex gap-2 justify-end mt-1">
            <button onClick={() => setMode('menu')} className={`px-2 py-1 text-xs rounded transition-colors ${theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}>Batal</button>
            <button onClick={() => {
               if (inputValue.trim()) {
                  activeMenu.data.name = inputValue.trim();
                  onChange(generateMindMapContent(content, mindMapData));
                  setActiveMenu(null);
               }
            }} className="px-2 py-1 text-xs rounded bg-blue-500 text-white hover:bg-blue-600 transition-colors">Simpan</button>
         </div>
      </div>
    );
  }

  if (mode === 'style') {
    return (
      <div className="flex flex-col gap-2 w-[220px] max-h-[350px] overflow-auto pr-1">
         <span className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Ubah Gaya Node</span>
         <div className="flex flex-col gap-3 mt-1">
            <div className="flex items-center justify-between">
              <label className={`text-[10px] uppercase font-semibold tracking-wider ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Warna Box</label>
              <input 
                 type="color" 
                 value={colorValue} 
                 onChange={e => setColorValue(e.target.value)}
                 className={`w-8 h-6 rounded border outline-none cursor-pointer ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-white border-slate-300'}`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className={`text-[10px] uppercase font-semibold tracking-wider ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Radius Sisi ({radiusValue}px)</label>
              <input 
                 type="range"
                 min="0" max="30"
                 value={radiusValue} 
                 onChange={e => setRadiusValue(Number(e.target.value))}
                 className={`w-full accent-blue-500`}
              />
            </div>
            <div className="flex items-center justify-between">
              <label className={`text-[10px] uppercase font-semibold tracking-wider ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Warna Teks</label>
              <input 
                 type="color" 
                 value={textColorValue} 
                 onChange={e => setTextColorValue(e.target.value)}
                 className={`w-8 h-6 rounded border outline-none cursor-pointer ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-white border-slate-300'}`}
              />
            </div>
            
            <div className={`p-2 rounded ${theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-100'}`}>
               <div className="flex items-center gap-2 mb-2">
                 <input type="checkbox" id="hasBorder" checked={hasBorder} onChange={e => setHasBorder(e.target.checked)} className="accent-blue-500" />
                 <label htmlFor="hasBorder" className={`text-xs ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Garis Sisi</label>
               </div>
               {hasBorder && (
                 <>
                   <div className="flex items-center justify-between mt-2">
                     <label className={`text-[10px] uppercase font-semibold tracking-wider ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Warna Garis</label>
                     <input type="color" value={borderColorValue} onChange={e => setBorderColorValue(e.target.value)} className={`w-8 h-6 rounded border outline-none cursor-pointer ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-white border-slate-300'}`} />
                   </div>
                   <div className="flex flex-col gap-1 mt-2">
                     <label className={`text-[10px] uppercase font-semibold tracking-wider ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Tebal Garis ({borderWidthValue}px)</label>
                     <input type="range" min="1" max="10" step="0.5" value={borderWidthValue} onChange={e => setBorderWidthValue(Number(e.target.value))} className={`w-full accent-blue-500`} />
                   </div>
                 </>
               )}
            </div>

            <div className={`p-2 rounded ${theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-100'}`}>
               <div className="flex items-center gap-2 mb-2">
                 <input type="checkbox" id="hasShadow" checked={hasShadow} onChange={e => setHasShadow(e.target.checked)} className="accent-blue-500" />
                 <label htmlFor="hasShadow" className={`text-xs ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Efek Shadow</label>
               </div>
               {hasShadow && (
                 <>
                   <div className="flex items-center justify-between mt-2">
                     <label className={`text-[10px] uppercase font-semibold tracking-wider ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Warna Shadow</label>
                     <input type="color" value={shadowColorValue} onChange={e => setShadowColorValue(e.target.value)} className={`w-8 h-6 rounded border outline-none cursor-pointer ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-white border-slate-300'}`} />
                   </div>
                   <div className="flex flex-col gap-1 mt-2">
                     <label className={`text-[10px] uppercase font-semibold tracking-wider ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Radius Shadow ({shadowBlurValue}px)</label>
                     <input type="range" min="1" max="30" value={shadowBlurValue} onChange={e => setShadowBlurValue(Number(e.target.value))} className={`w-full accent-blue-500`} />
                   </div>
                 </>
               )}
            </div>
         </div>
         <div className="flex gap-2 justify-end mt-2">
            <button onClick={() => setMode('menu')} className={`px-2 py-1 text-xs rounded transition-colors ${theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}>Batal</button>
            <button onClick={() => {
               activeMenu.data.color = colorValue;
               activeMenu.data.borderRadius = radiusValue;
               activeMenu.data.textColor = textColorValue;
               activeMenu.data.strokeWidth = hasBorder ? borderWidthValue : 0;
               activeMenu.data.strokeColor = hasBorder ? borderColorValue : undefined;
               activeMenu.data.shadowColor = hasShadow ? shadowColorValue : undefined;
               activeMenu.data.shadowBlur = hasShadow ? shadowBlurValue : undefined;
               onChange(generateMindMapContent(content, mindMapData));
               setActiveMenu(null);
            }} className="px-2 py-1 text-xs rounded bg-blue-500 text-white hover:bg-blue-600 transition-colors">Simpan</button>
         </div>
      </div>
    );
  }

  if (mode === 'add') {
    return (
      <div className="flex flex-col gap-2">
         <span className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Tambah Sub-Jalur</span>
         <input 
            type="text" 
            autoFocus 
            value={inputValue} 
            onChange={e => setInputValue(e.target.value)}
            placeholder="Nama node baru..."
            className={`w-full p-1.5 text-sm rounded border outline-none ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-300 text-black'}`}
         />
         <div className="flex gap-2 justify-end mt-1">
            <button onClick={() => setMode('menu')} className={`px-2 py-1 text-xs rounded transition-colors ${theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}>Batal</button>
            <button onClick={() => {
               if (inputValue.trim()) {
                  if (!activeMenu.data.children) activeMenu.data.children = [];
                  activeMenu.data.children.push({ name: inputValue.trim() });
                  onChange(generateMindMapContent(content, mindMapData));
                  setActiveMenu(null);
               }
            }} className="px-2 py-1 text-xs rounded bg-emerald-500 text-white hover:bg-emerald-600 transition-colors">Tambah</button>
         </div>
      </div>
    );
  }

  if (mode === 'delete') {
    return (
      <div className="flex flex-col gap-2">
         <span className={`text-xs font-semibold text-red-500`}>Hapus Node Ini?</span>
         <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Semua sub-jalurnya akan terhapus.</span>
         <div className="flex gap-2 justify-end mt-1">
            <button onClick={() => setMode('menu')} className={`px-2 py-1 text-xs rounded transition-colors ${theme === 'dark' ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}>Batal</button>
            <button onClick={() => {
                if (activeMenu.parentData) {
                   activeMenu.parentData.children = activeMenu.parentData.children?.filter(c => c !== activeMenu.data);
                   if (activeMenu.parentData.children?.length === 0) delete activeMenu.parentData.children;
                   onChange(generateMindMapContent(content, mindMapData));
                }
                setActiveMenu(null);
            }} className="px-2 py-1 text-xs rounded bg-red-500 text-white hover:bg-red-600 transition-colors">Ya, Hapus</button>
         </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 w-full">
         <button 
            onClick={() => { setMode('edit'); setInputValue(activeMenu.data.name); }}
            className={`px-3 py-1.5 text-xs text-left w-full rounded-md transition-colors ${theme === 'dark' ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-slate-100 text-slate-700'}`}
         >
            Edit Teks Node
         </button>
         <button 
            onClick={() => { setMode('style'); }}
            className={`px-3 py-1.5 text-xs text-left w-full rounded-md transition-colors flex items-center justify-between ${theme === 'dark' ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-slate-100 text-slate-700'}`}
         >
            <span>Ubah Gaya</span>
            <div className="flex items-center gap-1">
               <div className="w-3 h-3 rounded-full border border-gray-400" style={{ backgroundColor: colorValue }}></div>
            </div>
         </button>
         <button 
            onClick={() => { setMode('add'); setInputValue(''); }}
            className={`px-3 py-1.5 text-xs text-left w-full rounded-md transition-colors ${theme === 'dark' ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-slate-100 text-slate-700'}`}
         >
            Tambah Sub-Jalur
         </button>
         {activeMenu.parentData && (
         <button 
            onClick={() => setMode('delete')}
            className={`px-3 py-1.5 text-xs text-left w-full rounded-md transition-colors text-red-500 ${theme === 'dark' ? 'hover:bg-red-500/10' : 'hover:bg-red-50'}`}
         >
            Hapus Jalur
         </button>
         )}
    </div>
  );
};

export const MindMapRenderer: React.FC<MindMapProps> = ({ 
  content, 
  theme, 
  onChange,
  viewMode: propViewMode,
  onViewModeChange,
  layout: propLayout,
  onLayoutChange,
  hideControls
}) => {
  const [_layout, _setLayout] = useState<LayoutType>('horizontal');
  const layout = propLayout || _layout;
  const setLayout = onLayoutChange || _setLayout;

  const [_viewMode, _setViewMode] = useState<'canvas' | 'table'>('canvas');
  const viewMode = propViewMode || _viewMode;
  const setViewMode = onViewModeChange || _setViewMode;

  const [isPanMode, setIsPanMode] = useState(false);
  const [activeMenu, setActiveMenu] = useState<{
     x: number;
     y: number;
     data: MindMapData;
     parentData?: MindMapData;
  } | null>(null);
  const mindMapData = useMemo(() => parseMindMap(content), [content]);

  useEffect(() => {
     setActiveMenu(null);
  }, [layout, viewMode, mindMapData]);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const isPanModeRef = useRef(isPanMode);
  useEffect(() => {
     isPanModeRef.current = isPanMode;
  }, [isPanMode]);

  useEffect(() => {
    if (!mindMapData || !svgRef.current || !containerRef.current || viewMode !== 'canvas') return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 600;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous render

    const g = svg.append("g");

    // Implement Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .filter((event: any) => {
        if (event.type === 'mousedown' || event.type === 'touchstart') {
           return isPanModeRef.current;
        }
        return true;
      })
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });
      
    svg.call(zoom);
    zoomRef.current = zoom;

    const root = d3.hierarchy<MindMapData>(mindMapData);

    svg.on("mousedown", () => {
       setActiveMenu(null);
    });

    const isDark = theme === 'dark';
    const textColor = isDark ? '#e2e8f0' : '#1e293b';
    const lineColor = isDark ? '#3b82f6' : '#94a3b8'; // Improved line color visibility
    const nodeBg = isDark ? '#1e293b' : '#ffffff';
    const nodeStroke = isDark ? '#3b82f6' : '#3b82f6';

    const renderNodeBox = (nodeEnter: d3.Selection<SVGGElement, d3.HierarchyPointNode<MindMapData>, SVGGElement, unknown>, isHorizontal = false) => {
      const g = nodeEnter.append("g")
        .style("cursor", onChange ? "pointer" : "default")
        .on("click", (event, d) => {
           if (!onChange) return;
           event.stopPropagation();
           
           const gNode = event.currentTarget as SVGGElement;
           const rect = gNode.getBoundingClientRect();
           if (containerRef.current) {
             const containerRect = containerRef.current.getBoundingClientRect();
             setActiveMenu({
               x: rect.left - containerRect.left + (rect.width / 2),
               y: rect.top - containerRect.top + rect.height + 5,
               data: d.data,
               parentData: d.parent?.data
             });
           }
        });

      g.append("rect")
        .attr("rx", d => d.data.borderRadius !== undefined ? d.data.borderRadius : 6)
        .attr("ry", d => d.data.borderRadius !== undefined ? d.data.borderRadius : 6)
        .attr("fill", (d) => d.data.color || (d.depth === 0 ? (isDark ? '#3b82f6' : '#eff6ff') : nodeBg))
        .attr("stroke", (d) => d.data.strokeColor || (d.depth === 0 ? '#2563eb' : nodeStroke))
        .attr("stroke-width", d => d.data.strokeWidth !== undefined ? d.data.strokeWidth : 1.5)
        .attr("width", d => (d.data.name.length * 7) + 40)
        .attr("height", 30)
        .attr("y", -15)
        .attr("x", d => {
          if (isHorizontal) {
            return d.children ? -((d.data.name.length * 7) + 40) : 0;
          } else {
            return -(((d.data.name.length * 7) + 40) / 2);
          }
        })
        .style("filter", d => d.data.shadowColor ? `drop-shadow(0px 2px ${d.data.shadowBlur || 4}px ${d.data.shadowColor})` : "none");

      g.append("text")
        .attr("dy", "0.32em")
        .attr("x", d => {
          if (isHorizontal) {
            return d.children ? -20 : 20;
          } else {
            return 0;
          }
        })
        .attr("text-anchor", d => {
          if (isHorizontal) {
            return d.children ? "end" : "start";
          } else {
            return "middle";
          }
        })
        .attr("fill", d => d.data.textColor || (d.depth === 0 && isDark ? '#ffffff' : textColor))
        .style("font-family", "inherit")
        .style("font-size", "12px")
        .style("font-weight", d => d.depth === 0 ? "700" : "500")
        .text(d => d.data.name);
    }

    if (layout === 'horizontal') {
      const dx = 40;
      const dy = 250;
      const tree = d3.tree<MindMapData>().nodeSize([dx, dy]);
      tree(root);

      let x0 = Infinity;
      let x1 = -x0;
      root.each(d => {
        if (d.x > x1) x1 = d.x;
        if (d.x < x0) x0 = d.x;
      });

      const nextTransform = d3.zoomIdentity.translate(width / 4, height / 2 - (x0 + x1) / 2).scale(0.9);
      svg.call(zoom.transform, nextTransform);

      g.append("g")
        .attr("fill", "none")
        .attr("stroke", lineColor)
        .attr("stroke-width", 1.5)
        .attr("stroke-opacity", 0.5)
        .selectAll("path")
        .data(root.links())
        .join("path")
        .attr("d", d3.linkHorizontal<any, d3.HierarchyPointNode<any>>()
            .x(d => d.y)
            .y(d => d.x));

      const node = g.append("g")
        .selectAll("g")
        .data(root.descendants())
        .join("g")
        .attr("transform", d => `translate(${d.y},${d.x})`);

      renderNodeBox(node as any, true);

    } else if (layout === 'vertical') {
      const dx = 200;
      const dy = 80;
      const tree = d3.tree<MindMapData>().nodeSize([dx, dy]);
      tree(root);

      let x0 = Math.min(...root.descendants().map(d => d.x));
      let x1 = Math.max(...root.descendants().map(d => d.x));

      const nextTransform = d3.zoomIdentity.translate(width / 2 - (x0 + x1) / 2, Math.max(100, height / 4)).scale(0.8);
      svg.call(zoom.transform, nextTransform);

      g.append("g")
        .attr("fill", "none")
        .attr("stroke", lineColor)
        .attr("stroke-width", 1.5)
        .attr("stroke-opacity", 0.5)
        .selectAll("path")
        .data(root.links())
        .join("path")
        .attr("d", d3.linkVertical<any, d3.HierarchyPointNode<any>>()
            .x(d => d.x)
            .y(d => d.y));

      const node = g.append("g")
        .selectAll("g")
        .data(root.descendants())
        .join("g")
        .attr("transform", d => `translate(${d.x},${d.y})`);

      renderNodeBox(node as any, false);

    } else if (layout === 'cluster-horizontal') {
      const dx = 40;
      const dy = 250;
      const cluster = d3.cluster<MindMapData>().nodeSize([dx, dy]);
      cluster(root);

      let x0 = Infinity;
      let x1 = -x0;
      root.each(d => {
        if (d.x > x1) x1 = d.x;
        if (d.x < x0) x0 = d.x;
      });

      const nextTransform = d3.zoomIdentity.translate(width / 4, height / 2 - (x0 + x1) / 2).scale(0.9);
      svg.call(zoom.transform, nextTransform);

      g.append("g")
        .attr("fill", "none")
        .attr("stroke", lineColor)
        .attr("stroke-width", 1.5)
        .attr("stroke-opacity", 0.5)
        .selectAll("path")
        .data(root.links())
        .join("path")
        .attr("d", d3.linkHorizontal<any, d3.HierarchyPointNode<any>>()
            .x(d => d.y)
            .y(d => d.x));

      const node = g.append("g")
        .selectAll("g")
        .data(root.descendants())
        .join("g")
        .attr("transform", d => `translate(${d.y},${d.x})`);

      renderNodeBox(node as any, true);

    } else if (layout === 'cluster-vertical') {
      const dx = 200;
      const dy = 80;
      const cluster = d3.cluster<MindMapData>().nodeSize([dx, dy]);
      cluster(root);

      let x0 = Math.min(...root.descendants().map(d => d.x));
      let x1 = Math.max(...root.descendants().map(d => d.x));

      const nextTransform = d3.zoomIdentity.translate(width / 2 - (x0 + x1) / 2, Math.max(100, height / 4)).scale(0.8);
      svg.call(zoom.transform, nextTransform);

      g.append("g")
        .attr("fill", "none")
        .attr("stroke", lineColor)
        .attr("stroke-width", 1.5)
        .attr("stroke-opacity", 0.5)
        .selectAll("path")
        .data(root.links())
        .join("path")
        .attr("d", d3.linkVertical<any, d3.HierarchyPointNode<any>>()
            .x(d => d.x)
            .y(d => d.y));

      const node = g.append("g")
        .selectAll("g")
        .data(root.descendants())
        .join("g")
        .attr("transform", d => `translate(${d.x},${d.y})`);

      renderNodeBox(node as any, false);
      
    } else if (layout === 'radial') {
      const radius = Math.min(width, height) / 2 - 40;
      const tree = d3.tree<MindMapData>().size([2 * Math.PI, radius]).separation((a, b) => (a.parent === b.parent ? 1 : 2) / a.depth);
      tree(root);

      const nextTransform = d3.zoomIdentity.translate(width / 2, height / 2).scale(0.9);
      svg.call(zoom.transform, nextTransform);

      g.append("g")
        .attr("fill", "none")
        .attr("stroke", lineColor)
        .attr("stroke-width", 1.5)
        .attr("stroke-opacity", 0.5)
        .selectAll("path")
        .data(root.links())
        .join("path")
        .attr("d", d3.linkRadial<any, d3.HierarchyPointNode<any>>()
            .angle(d => d.x)
            .radius(d => d.y));

      const node = g.append("g")
        .selectAll("g")
        .data(root.descendants())
        .join("g")
        .attr("transform", d => `rotate(${d.x * 180 / Math.PI - 90}) translate(${d.y},0)`);

      const nodeGroup = node.append("g")
        .style("cursor", onChange ? "pointer" : "default")
        .on("click", (event, d) => {
           if (!onChange) return;
           event.stopPropagation();
           const gNode = event.currentTarget as SVGGElement;
           const rect = gNode.getBoundingClientRect();
           if (containerRef.current) {
             const containerRect = containerRef.current.getBoundingClientRect();
             setActiveMenu({
               x: rect.left - containerRect.left + (rect.width / 2),
               y: rect.top - containerRect.top + rect.height + 5,
               data: d.data,
               parentData: d.parent?.data
             });
           }
        });

      nodeGroup.append("circle")
        .attr("fill", d => d.data.color || (d.depth === 0 ? (isDark ? '#3b82f6' : '#2563eb') : nodeBg))
        .attr("stroke", d => d.data.strokeColor || (d.depth === 0 ? '#ffffff' : nodeStroke))
        .attr("stroke-width", d => d.data.strokeWidth !== undefined ? d.data.strokeWidth : 1.5)
        .attr("r", d => d.depth === 0 ? 8 : 4)
        .style("filter", d => d.data.shadowColor ? `drop-shadow(0px 2px ${d.data.shadowBlur || 4}px ${d.data.shadowColor})` : "none");

      nodeGroup.append("text")
        .attr("dy", "0.31em")
        .attr("x", d => d.x < Math.PI === !d.children ? 8 : -8)
        .attr("text-anchor", d => d.x < Math.PI === !d.children ? "start" : "end")
        .attr("transform", d => d.x >= Math.PI ? "rotate(180)" : null)
        .attr("fill", d => d.data.textColor || textColor)
        .style("font-family", "inherit")
        .style("font-size", "12px")
        .style("font-weight", d => d.depth === 0 ? "700" : "500")
        .text(d => d.data.name);
    }
  }, [mindMapData, theme, layout]);

  const handleZoomIn = () => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current).transition().call(zoomRef.current.scaleBy, 1.3);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current).transition().call(zoomRef.current.scaleBy, 0.7);
    }
  };

  const handleResetZoom = () => {
    if (svgRef.current && zoomRef.current && containerRef.current) {
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      let identity = d3.zoomIdentity.translate(width / 2, height / 2).scale(0.9);
      
      if (layout === 'horizontal') {
        identity = d3.zoomIdentity.translate(width / 4, height / 2).scale(0.9);
      } else if (layout === 'vertical') {
        identity = d3.zoomIdentity.translate(width / 2, Math.max(100, height / 4)).scale(0.9);
      }
      
      d3.select(svgRef.current).transition().call(zoomRef.current.transform, identity);
    }
  };

  if (!mindMapData) {
    return (
        <div className={`p-4 border rounded-lg text-center ${theme === 'dark' ? 'bg-red-900/20 text-red-400 border-red-900/50' : 'bg-red-50 text-red-600 border-red-200'}`}>
            Data JSON mind map tidak valid. Silakan tekan revisi AI.
        </div>
    );
  }

  const renderTableRows = (data: MindMapData, level: number = 0, path: string = ''): React.ReactNode[] => {
     const currentPath = path ? `${path} > ${data.name}` : data.name;
     let rows: React.ReactNode[] = [
       <tr key={currentPath} className={`${theme === 'dark' ? 'border-white/5' : 'border-slate-100/80'} border-b hover:${theme === 'dark' ? 'bg-[#2c2c2e]/50' : 'bg-[#FCFCFC]'} transition-colors`}>
         <td className={`p-3 text-xs md:text-sm font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{level}</td>
         <td className="p-3 text-xs md:text-sm" style={{ paddingLeft: `${level * 1.5 + 0.75}rem` }}>
             <span className={`inline-block w-1.5 h-1.5 md:w-2 md:h-2 rounded-full mr-2 ${level === 0 ? 'bg-blue-500' : 'bg-slate-400'}`}></span>
             <span className={`${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{data.name}</span>
         </td>
         <td className={`p-3 text-[10px] md:text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{currentPath}</td>
       </tr>
     ];
     if (data.children) {
       data.children.forEach(c => {
          rows = rows.concat(renderTableRows(c, level + 1, currentPath));
       });
     }
     return rows;
  };

  return (
    <div className={`relative flex flex-col w-full h-full min-h-[500px] border-0 rounded-xl overflow-hidden ${theme === 'dark' ? 'bg-[#0f172a]' : 'bg-transparent'}`}>
      <div className={`absolute top-4 left-4 z-10 flex items-center gap-3 backdrop-blur-md rounded-lg p-1.5 border shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${hideControls ? 'hidden md:flex' : ''} ${theme === 'dark' ? 'bg-[#1c1c1e]/80 border-white/5/50' : 'bg-white/80 border-slate-100/80/50'}`}>
         
         <div className="flex items-center">
            <select 
               value={viewMode}
               onChange={(e) => setViewMode(e.target.value as 'canvas' | 'table')}
               className={`text-xs px-3 py-1.5 rounded-md outline-none cursor-pointer font-medium border-0 bg-transparent mr-2 ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700 hover:bg-slate-100'}`}
            >
               <option value="canvas">Mode Grafis</option>
               <option value="table">Mode Tabel</option>
            </select>

            {viewMode === 'canvas' && (
              <select 
                 value={layout} 
                 onChange={(e) => setLayout(e.target.value as LayoutType)}
                 className={`text-xs px-3 py-1.5 rounded-md outline-none cursor-pointer font-medium border-0 bg-transparent ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                 <option value="horizontal">Pohon Horizontal</option>
                 <option value="vertical">Pohon Vertikal</option>
                 <option value="cluster-horizontal">Kluster Horizontal</option>
                 <option value="cluster-vertical">Kluster Vertikal</option>
                 <option value="radial">Gaya Radial</option>
              </select>
            )}
         </div>

         {viewMode === 'canvas' && (
           <>
             <div className={`w-px h-4 ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-300'}`}></div>
             
             <div className="flex items-center gap-1">
                   <button 
                      onClick={() => setIsPanMode(!isPanMode)} 
                      className={`p-1.5 rounded transition-colors ${isPanMode ? 'bg-blue-500 text-white' : (theme === 'dark' ? 'text-slate-300 hover:bg-[#FCFCFC]0/10' : 'text-slate-600 hover:bg-[#FCFCFC]0/10')}`} 
                      title={isPanMode ? "Matikan Geser" : "Mode Geser"}
                   >
                      <Hand size={16} />
                   </button>
                   <button onClick={handleZoomOut} className={`p-1.5 rounded hover:bg-[#FCFCFC]0/10 transition-colors ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`} title="Zoom Out">
                      <ZoomOut size={16} />
                   </button>
                   <button onClick={handleResetZoom} className={`p-1.5 rounded hover:bg-[#FCFCFC]0/10 transition-colors ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`} title="Reset Zoom">
                      <Move size={16} />
                   </button>
                   <button onClick={handleZoomIn} className={`p-1.5 rounded hover:bg-[#FCFCFC]0/10 transition-colors ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`} title="Zoom In">
                      <ZoomIn size={16} />
                   </button>
             </div>
           </>
         )}
      </div>
      
      <div className="flex-1 w-full h-full relative overflow-hidden" ref={containerRef}>
         {viewMode === 'canvas' && activeMenu && onChange && mindMapData && (
           <div 
             className={`absolute z-20 flex flex-col gap-1 p-3 rounded-lg border shadow-xl ${theme === 'dark' ? 'bg-[#2c2c2e] border-white/5' : 'bg-white border-slate-100/80'}`}
             style={{ 
               left: `${activeMenu.x}px`, 
               top: `${activeMenu.y}px`, 
               transform: 'translate(-50%, 0)',
               minWidth: '200px'
             }}
             onMouseDown={(e) => e.stopPropagation()}
             onClick={(e) => e.stopPropagation()}
           >
             <PopupMenuContent 
               activeMenu={activeMenu} 
               setActiveMenu={setActiveMenu} 
               onChange={onChange} 
               content={content} 
               mindMapData={mindMapData} 
               theme={theme} 
             />
           </div>
         )}
         {viewMode === 'canvas' ? (
           <svg ref={svgRef} className={`w-full h-full ${isPanMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'} ${theme === 'dark' ? 'bg-[#0f172a]' : 'bg-[#FCFCFC]/50'}`} style={{ minHeight: '500px' }} />
         ) : (
           <div className={`w-full h-full overflow-auto pt-16 p-6 ${theme === 'dark' ? 'bg-[#0f172a]' : 'bg-[#FCFCFC]/50'}`}>
              <table className={`w-full text-left border-collapse ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>
                 <thead>
                    <tr className={`border-b ${theme === 'dark' ? 'border-white/5 bg-[#2c2c2e]/50' : 'border-slate-300 bg-slate-100'}`}>
                       <th className="p-3 font-semibold text-xs md:text-sm w-16 md:w-20">Level</th>
                       <th className="p-3 font-semibold text-xs md:text-sm">Nama Node</th>
                       <th className="p-3 font-semibold text-xs md:text-sm">Jalur</th>
                    </tr>
                 </thead>
                 <tbody>
                    {renderTableRows(mindMapData)}
                 </tbody>
              </table>
           </div>
         )}
      </div>
    </div>
  );
};
