import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MessageSquare, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { getAIInstance, createAbortPromise, abortableStream } from '../../services/geminiService';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { motion, useDragControls } from 'motion/react';

interface AIChatPopupProps {
  theme: 'light' | 'dark';
  context: string;
  isOpen: boolean;
  onClose: () => void;
}

export const AIChatPopup: React.FC<AIChatPopupProps> = ({ theme, context, isOpen, onClose }) => {
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>([
    { role: 'model', text: 'Halo! Ada yang ingin didiskusikan atau ditanyakan mengenai dokumen ini?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    const authMode = localStorage.getItem('alinlabs_auth_mode');
    if (authMode !== 'authenticated') return;

    if (!input.trim() || isLoading) return;
    
    const userMsg = input.trim();
    setInput('');
    const newMessages = [...messages, { role: 'user' as const, text: userMsg }];
    setMessages(newMessages);
    setIsLoading(true);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    const signal = abortController.signal;

    setMessages(prev => [...prev, { role: 'model', text: '' }]);

    try {
      const ai = getAIInstance();
      const systemInstruction = `Anda adalah asisten AI ramah yang membantu menjelaskan bagian dari dokumen.
Berikut adalah konteks dokumen yang sedang dilihat oleh pengguna saat ini:
<KonteksDokumen>
${context.substring(0, 50000)} {/* Limits text to avoid token overflow */}
</KonteksDokumen>
Jawab secara ringkas, padat, dan fokus pada konteks dokumen ini kecuali pengguna menanyakan hal lain. Gunakan format markdown yang nyaman dibaca.`;

      const contents = newMessages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }));

      const generationPromise = ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents,
        config: { systemInstruction, temperature: 0.7 }
      });

      const stream = await Promise.race([generationPromise, createAbortPromise(signal)]);

      let currentText = '';
      for await (const chunk of abortableStream(stream, signal)) {
        if (chunk.text) {
          currentText += chunk.text;
          setMessages(prev => {
            const next = [...prev];
            next[next.length - 1].text = currentText;
            return next;
          });
        }
      }
    } catch (err: any) {
      if (err.message !== 'Aborted') {
         console.error('Chat error:', err);
         setMessages(prev => {
            const next = [...prev];
            next[next.length - 1].text += '\n\n*(Terjadi kesalahan saat memproses respons)*';
            return next;
         });
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  if (!isOpen) return null;

  const content = (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[2147483646] p-0 animate-in fade-in duration-300 print:hidden" onClick={onClose} />
      <motion.div 
        drag
        dragMomentum={false}
        dragControls={dragControls}
        dragListener={false}
        initial={{ opacity: 0, scale: 0.98, x: 0, y: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        style={{
          zIndex: 2147483647,
        }}
        className={`fixed flex flex-col shadow-2xl md:rounded-[1.25rem] rounded-t-3xl resize-none md:resize overflow-hidden transition-all duration-300 md:top-[100px] md:right-[40px] md:w-[400px] md:min-w-[300px] md:h-[500px] md:min-h-[300px] md:max-h-[85vh] bottom-0 left-0 w-full h-[85vh] md:max-w-[90vw] ${
          theme === 'dark' ? 'bg-[#1c1c1e] border border-white/10' : 'bg-white border-t border-slate-100/80 md:border shadow-[0_-10px_40px_rgba(0,0,0,0.1)] md:shadow-2xl'
        }`}
      >
        <div className="md:hidden w-full flex justify-center py-2 flex-shrink-0 absolute top-0 inset-x-0 z-10 pointer-events-none">
            <div className={`w-12 h-1.5 rounded-full ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-300'}`}></div>
        </div>
        <div 
          onPointerDown={(e) => dragControls.start(e)}
          className={`cursor-move p-4 pt-6 md:pt-4 flex items-center justify-between flex-shrink-0 border-b touch-none ${theme === 'dark' ? 'border-white/10 text-slate-100 bg-[#2c2c2e]/50' : 'border-slate-100/80 text-slate-900 bg-[#FCFCFC]/50'}`}
        >
          <div className="flex items-center gap-3">
             <div className={`p-2 rounded-xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
               theme === 'dark' 
               ? 'bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/30' 
               : 'bg-indigo-100 text-indigo-600 ring-1 ring-indigo-200/50'
             }`}>
                 <MessageSquare size={18} className="drop-shadow-[0_2px_10px_rgb(0,0,0,0.02)]" />
             </div>
             <div>
               <h3 className={`text-base font-semibold tracking-tight leading-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Alin Asisten Chat</h3>
             </div>
          </div>
          <button onClick={onClose} className={`p-2 rounded-full transition-all duration-300 cursor-pointer ${theme === 'dark' ? 'hover:bg-[#2c2c2e] text-slate-400 hover:text-white' : 'hover:bg-slate-200 text-slate-500 hover:text-slate-800'}`}>
            <X size={20} />
          </button>
        </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              msg.role === 'user' 
                ? (theme === 'dark' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600')
                : (theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600')
            }`}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`p-3 rounded-xl max-w-[80%] text-sm ${
              msg.role === 'user'
                ? (theme === 'dark' ? 'bg-[#2c2c2e] text-slate-200' : 'bg-slate-100 text-slate-800')
                : (theme === 'dark' ? 'text-slate-300' : 'text-slate-600')
            }`}>
              <div className="prose prose-sm dark:prose-invert max-w-full">
                 <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                 >
                   {msg.text || '*Berpikir...*'}
                 </ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className={`p-4 border-t ${theme === 'dark' ? 'border-white/10 bg-[#1c1c1e]/90' : 'border-slate-100 bg-white/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]/90'}`}>
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanyakan sesuatu..."
            className={`flex-1 text-sm rounded-xl px-4 py-2.5 outline-none border transition-colors ${
              theme === 'dark' 
                ? 'bg-[#2c2c2e] border-white/5 text-slate-200 placeholder:text-slate-500 focus:border-indigo-500/50' 
                : 'bg-[#FCFCFC] border-slate-100/80 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400'
            }`}
          />
          {isLoading ? (
             <button
              type="button"
              onClick={handleStop}
              className={`p-2.5 rounded-xl flex items-center justify-center transition-colors ${
                theme === 'dark' ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-red-100 text-red-600 hover:bg-red-200'
              }`}
            >
              <X size={18} />
            </button>
          ) : (
            <div className="relative" data-auth-restricted="true">
              <button
                type="submit"
                disabled={!input.trim()}
                className={`p-2.5 rounded-xl flex items-center justify-center transition-colors disabled:opacity-50 ${
                  theme === 'dark' ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-indigo-600 text-white hover:bg-indigo-700'
                } ${localStorage.getItem('alinlabs_auth_mode') !== 'authenticated' ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Send size={18} />
              </button>
            </div>
          )}
        </form>
      </div>
    </motion.div>
    </>
  );

  return createPortal(content, document.body);
};
