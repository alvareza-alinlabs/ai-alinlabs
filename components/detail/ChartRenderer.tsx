import React, { useState, useId } from 'react';
import { 
    LineChart, Line, BarChart, Bar, AreaChart, Area, ComposedChart, 
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, ScatterChart, Scatter, FunnelChart, Funnel, LabelList
} from 'recharts';
import { Download, Image as ImageIcon } from 'lucide-react';
import { toPng } from 'html-to-image';
import { generateFileName, downloadFileAs } from '../../lib/utils';

interface ChartRendererProps {
  content: string;
  theme: 'light' | 'dark';
}

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];

export const ChartRenderer: React.FC<ChartRendererProps> = ({ content, theme }) => {
  const chartId = useId().replace(/:/g, '');
  const [isDownloading, setIsDownloading] = useState(false);
  const [overrideType, setOverrideType] = useState<string | null>(null);

  const handleDownloadImage = async () => {

    const node = document.getElementById(`chart-wrapper-${chartId}`);
    if (!node) return;
    setIsDownloading(true);
    try {
       const dataUrl = await toPng(node, { 
           backgroundColor: 'transparent',
           style: { overflow: 'visible' },
           filter: (n) => {
               if (n.tagName === 'LINK') return false;
               if (n.classList && n.classList.contains('no-export')) return false;
               return true;
           },
           cacheBust: true,
       });
       const filename = generateFileName('Grafik', 'Data', 'png');
       await downloadFileAs(filename, dataUrl, 'image/png');
    } catch (err) {
       console.error('Gagal mengunduh gambar:', err);
    } finally {
       setIsDownloading(false);
    }
  };

  try {
    const config = JSON.parse(content);
    const { type = 'composed', data = [], xAxisKey = 'name', series = [] } = config;
    const finalType = overrideType || type;

    const textColor = theme === 'dark' ? '#94a3b8' : '#64748b';
    const gridColor = theme === 'dark' ? '#334155' : '#e2e8f0';

    const renderCustomTooltip = (props: any) => {
        const { active, payload, label } = props;
        if (active && payload && payload.length) {
            return (
                <div className={`p-3 rounded-lg shadow-[0_8px_30px_rgb(0,0,0,0.04)] border ${theme === 'dark' ? 'bg-[#2c2c2e] border-white/5' : 'bg-white border-slate-100/80'}`}>
                    <p className={`font-semibold mb-2 ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{label}</p>
                    {payload.map((entry: any, index: number) => (
                        <div key={index} className="flex items-center gap-2 text-sm mt-1">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                            <span className={theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}>
                                {entry.name || entry.dataKey}: <span className="font-semibold">{entry.value}</span>
                            </span>
                        </div>
                    ))}
                </div>
            );
        }
        return null;
    };

    const ChartComponent = finalType === 'line' ? LineChart :
                           finalType === 'bar' ? BarChart :
                           finalType === 'area' ? AreaChart :
                           finalType === 'pie' ? PieChart :
                           ComposedChart;

     const ChartTypeSelector = () => (
         <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg border border-slate-100/80/20 mr-2 no-export flex-wrap max-w-[200px] md:max-w-none">
             {['bar', 'line', 'area', 'pie', 'scatter', 'funnel'].map((t) => (
                 <button
                     key={t}
                     onClick={() => setOverrideType(t)}
                     className={`px-2 py-1 text-[10px] font-semibold uppercase rounded-md transition-colors ${
                         finalType === t
                             ? (theme === 'dark' ? 'bg-indigo-500 text-white' : 'bg-indigo-100 text-indigo-700')
                             : (theme === 'dark' ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-700' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100')
                     }`}
                     title={`Ubah ke ${t}`}
                 >
                     {t}
                 </button>
             ))}
         </div>
     );

     if (finalType === 'pie') {
        return (
          <div id={`chart-wrapper-${chartId}`} className={`w-full my-8 rounded-xl border shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${theme === 'dark' ? 'bg-[#2c2c2e]/50 border-white/5' : 'bg-white border-slate-100/80'} print:border-none print:shadow-none print:my-0`}>
            <div className={`no-export select-none px-4 py-3 border-b flex justify-between items-center ${theme === 'dark' ? 'bg-indigo-900/40 border-indigo-500/30' : 'bg-indigo-50/80 border-indigo-200'} print:hidden`}>
                <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>
                    </div>
                    <div>
                       <span className={`text-[13px] font-semibold tracking-wide block ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-800'}`}>Visualisasi Data</span>
                       <span className={`text-[11px] font-medium ${theme === 'dark' ? 'text-sky-400/90' : 'text-sky-600'}`}>* Salin/screenshot grafik ini ke bab skripsi Anda.</span>
                    </div>
                </div>
                <div className="flex items-center">
                    <ChartTypeSelector />
                    <button 
                      onClick={handleDownloadImage}
                      disabled={isDownloading}
                      className={`no-export flex items-center gap-1.5 text-xs font-medium px-2 py-1.5 rounded-md transition-all ${
                          isDownloading
                              ? 'bg-indigo-500/50 text-white cursor-wait'
                              : (theme === 'dark' ? 'bg-white/5 hover:bg-white/10 hover:text-white' : 'bg-white hover:bg-[#FCFCFC] text-slate-700 shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-slate-100/80')
                      }`}
                      title="Unduh visualisasi sebagai Gambar PNG"
                  >
                      {isDownloading ? <ImageIcon size={14} className="animate-pulse"/> : <Download size={14} />}
                      {isDownloading ? 'Memproses...' : 'Unduh PNG'}
                  </button>
                </div>
            </div>
            <div className="p-6 md:p-8 w-full h-[400px] md:h-[450px] min-h-[400px] pb-10">
                <ResponsiveContainer width="100%" height="100%">
                   <PieChart margin={{ top: 20, right: 20, bottom: 30, left: 20 }}>
                     <Tooltip content={renderCustomTooltip} />
                     <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '20px', paddingBottom: '10px' }} verticalAlign="bottom" height={36} />
                     {series.map((s: any, idx: number) => (
                        <Pie 
                          key={idx} 
                          data={data} 
                          dataKey={s.dataKey || "value"} 
                          nameKey={xAxisKey || "name"}
                          cx="50%" 
                          cy="50%" 
                          outerRadius={s.outerRadius || 120} 
                          innerRadius={s.innerRadius || 0}
                          fill={s.color || COLORS[idx % COLORS.length]}
                          label
                        >
                            {data.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                     ))}
                   </PieChart>
                </ResponsiveContainer>
            </div>
          </div>
        );
     }
 
     if (finalType === 'scatter' || finalType === 'funnel') {
        const isScatter = finalType === 'scatter';
        return (
          <div id={`chart-wrapper-${chartId}`} className={`w-full my-8 rounded-xl border shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${theme === 'dark' ? 'bg-[#2c2c2e]/50 border-white/5' : 'bg-white border-slate-100/80'} print:border-none print:shadow-none print:my-0`}>
            <div className={`no-export select-none px-4 py-3 border-b flex justify-between items-center ${theme === 'dark' ? 'bg-indigo-900/40 border-indigo-500/30' : 'bg-indigo-50/80 border-indigo-200'} print:hidden`}>
                <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            {isScatter ? <path d="M3 3v18h18 M7 14h.01 M11 9h.01 M15 16h.01 M19 11h.01" /> : <path d="M22 3H2l8 9.46V19l4 2v-8.46L22 3z" />}
                        </svg>
                    </div>
                    <div>
                       <span className={`text-[13px] font-semibold tracking-wide block ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-800'}`}>Visualisasi Data</span>
                       <span className={`text-[11px] font-medium ${theme === 'dark' ? 'text-sky-400/90' : 'text-sky-600'}`}>* Salin/screenshot grafik ini ke bab skripsi Anda.</span>
                    </div>
                </div>
                <div className="flex items-center">
                    <ChartTypeSelector />
                    <button 
                      onClick={handleDownloadImage}
                      disabled={isDownloading}
                      className={`no-export flex items-center gap-1.5 text-xs font-medium px-2 py-1.5 rounded-md transition-all ${
                          isDownloading
                              ? 'bg-indigo-500/50 text-white cursor-wait'
                              : (theme === 'dark' ? 'bg-white/5 hover:bg-white/10 hover:text-white' : 'bg-white hover:bg-[#FCFCFC] text-slate-700 shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-slate-100/80')
                      }`}
                      title="Unduh visualisasi sebagai Gambar PNG"
                  >
                      {isDownloading ? <ImageIcon size={14} className="animate-pulse"/> : <Download size={14} />}
                      {isDownloading ? 'Memproses...' : 'Unduh PNG'}
                  </button>
                </div>
            </div>
            <div className="p-6 md:p-8 w-full h-[400px] md:h-[450px] min-h-[400px] pb-10">
                <ResponsiveContainer width="100%" height="100%">
                   {isScatter ? (
                       <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
                           <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                           <XAxis dataKey={xAxisKey} name={xAxisKey} stroke={textColor} fontSize={12} />
                           {/* Using the first series for the Y Axis dataKey */}
                           <YAxis dataKey={series[0]?.dataKey || "value"} name={series[0]?.name || series[0]?.dataKey || "value"} stroke={textColor} fontSize={12} />
                           <Tooltip cursor={{ strokeDasharray: '3 3' }} content={renderCustomTooltip} />
                           <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '20px', paddingBottom: '10px' }} verticalAlign="bottom" height={36} />
                           {series.map((s: any, idx: number) => (
                               <Scatter key={idx} name={s.name || s.dataKey} data={data} fill={s.color || COLORS[idx % COLORS.length]}>
                                   {data.map((entry: any, index: number) => (
                                       <Cell key={`cell-${index}`} fill={s.color || COLORS[(index + idx) % COLORS.length]} />
                                   ))}
                               </Scatter>
                           ))}
                       </ScatterChart>
                   ) : (
                       <FunnelChart>
                           <Tooltip content={renderCustomTooltip} />
                           <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '20px', paddingBottom: '10px' }} verticalAlign="bottom" height={36} />
                           <Funnel dataKey={series[0]?.dataKey || "value"} data={data} isAnimationActive>
                               <LabelList position="right" fill={textColor} stroke="none" dataKey={xAxisKey} />
                               {data.map((entry: any, index: number) => (
                                   <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                               ))}
                           </Funnel>
                       </FunnelChart>
                   )}
                </ResponsiveContainer>
            </div>
          </div>
        );
     }
 
     return (
       <div id={`chart-wrapper-${chartId}`} className={`w-full my-8 rounded-xl border shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${theme === 'dark' ? 'bg-[#2c2c2e]/50 border-white/5' : 'bg-white border-slate-100/80'} print:border-none print:shadow-none print:my-0`}>
         <div className={`no-export select-none px-4 py-3 border-b flex justify-between items-center ${theme === 'dark' ? 'bg-indigo-900/40 border-indigo-500/30' : 'bg-indigo-50/80 border-indigo-200'} print:hidden`}>
             <div className="flex items-center gap-3">
                 <div className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
                 </div>
                 <div>
                    <span className={`text-[13px] font-semibold tracking-wide block ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-800'}`}>Visualisasi Data</span>
                    <span className={`text-[11px] font-medium ${theme === 'dark' ? 'text-sky-400/90' : 'text-sky-600'}`}>* Salin/screenshot grafik ini ke bab skripsi Anda.</span>
                 </div>
             </div>
             <div className="flex items-center">
                 <ChartTypeSelector />
                 <button 
                      onClick={handleDownloadImage}
                      disabled={isDownloading}
                      className={`no-export flex items-center gap-1.5 text-xs font-medium px-2 py-1.5 rounded-md transition-all ${
                          isDownloading
                              ? 'bg-indigo-500/50 text-white cursor-wait'
                              : (theme === 'dark' ? 'bg-white/5 hover:bg-white/10 hover:text-white' : 'bg-white hover:bg-[#FCFCFC] text-slate-700 shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-slate-100/80')
                      }`}
                      title="Unduh visualisasi sebagai Gambar PNG"
                  >
                      {isDownloading ? <ImageIcon size={14} className="animate-pulse"/> : <Download size={14} />}
                      {isDownloading ? 'Memproses...' : 'Unduh PNG'}
                  </button>
             </div>
         </div>
         <div className="p-6 md:p-8 w-full h-[400px] md:h-[450px] min-h-[400px] pb-10">
           <ResponsiveContainer width="100%" height="100%">
          <ChartComponent data={data} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey={xAxisKey} stroke={textColor} fontSize={12} tickLine={false} axisLine={false} dy={15} />
            <YAxis stroke={textColor} fontSize={12} tickLine={false} axisLine={false} dx={-10} />
            <Tooltip content={renderCustomTooltip} />
            <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '20px', paddingBottom: '10px' }} verticalAlign="bottom" height={36} />
            
             {series.map((s: any, idx: number) => {
               const ChartElem = (finalType === 'line' || s.type === 'line') ? Line :
                                 (finalType === 'bar' || s.type === 'bar') ? Bar :
                                 (finalType === 'area' || s.type === 'area') ? Area : Line;
                                 
               return React.createElement(ChartElem as any, {
                   key: idx,
                   type: "monotone",
                   dataKey: s.dataKey,
                   name: s.name || s.dataKey,
                   fill: s.color || COLORS[idx % COLORS.length],
                   stroke: s.color || COLORS[idx % COLORS.length],
                   strokeWidth: 2,
                   // Bar specific
                   radius: (finalType === 'bar' || s.type === 'bar') ? [4, 4, 0, 0] : undefined,
                   // Area specific
                   fillOpacity: (finalType === 'area' || s.type === 'area') ? 0.3 : 1
               });
            })}
          </ChartComponent>
           </ResponsiveContainer>
         </div>
       </div>
    );
  } catch (error) {
    return (
      <div className={`p-4 rounded-lg my-4 text-sm font-mono text-red-500 bg-red-500/10 border border-red-500/20`}>
        Error rendering chart: Invalid JSON format.
      </div>
    );
  }
};
