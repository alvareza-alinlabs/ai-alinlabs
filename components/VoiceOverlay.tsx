
import React, { useEffect, useRef, useState } from 'react';
import { X, Mic, StopCircle, Radio, Activity, MicOff, RefreshCw, Zap } from 'lucide-react';
import { LiveServerMessage, Modality } from '@google/genai';
import { getAIInstance } from '../services/geminiService';
import { IDENTITY_RULES } from '../services/founder';

interface VoiceOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
}

function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return new Blob([int16.buffer], { type: 'audio/pcm' });
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): AudioBuffer {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

export const VoiceOverlay: React.FC<VoiceOverlayProps> = ({ isOpen, onClose, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'connecting' | 'listening' | 'speaking' | 'error'>('connecting');
  const [errorMessage, setErrorMessage] = useState('');
  
  // Audio Refs
  const inputContextRef = useRef<AudioContext | null>(null);
  const outputContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null); // To store the session promise/object

  const introAudioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Session
  useEffect(() => {
    if (!isOpen) {
      cleanup();
      return;
    }

    setStatus('connecting');
    setErrorMessage('Menginisialisasi sistem suara...');
    
    const introAudio = new Audio('/music/opening-voice.mp3');
    introAudioRef.current = introAudio;
    
    const checkAuthAndStart = () => {
        const isAuth = typeof window !== 'undefined' && window.localStorage.getItem('alinlabs_auth_mode') === 'authenticated';
        if (!isAuth) {
           setStatus('error');
           const errorText = "Silakan verifikasi PIN ID Anda terlebih dahulu untuk melanjutkan.";
           setErrorMessage(errorText);
           
           if ('speechSynthesis' in window) {
              const utterance = new SpeechSynthesisUtterance(errorText);
              utterance.lang = 'id-ID';
              window.speechSynthesis.speak(utterance);
           }
        } else {
             startSession();
        }
    };

    introAudio.play().then(() => {
        introAudio.onended = () => {
             checkAuthAndStart();
        };
    }).catch((e) => {
        console.error("Intro audio play failed", e);
        checkAuthAndStart();
    });

    return () => {
      cleanup();
    };
  }, [isOpen]);

  // Visualizer Loop
  useEffect(() => {
    if (!isOpen) return;

    let animationId: number;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const analyser = analyserRef.current;

    const render = () => {
      if (!canvas || !ctx || !analyser) return;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyser.getByteFrequencyData(dataArray);

      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(width, height) / 4;

      ctx.clearRect(0, 0, width, height);

      // Draw futuristic circle visualizer
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius - 10, 0, 2 * Math.PI);
      ctx.strokeStyle = theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.1)';
      ctx.lineWidth = 2;
      ctx.stroke();

      const bars = 60;
      const step = (Math.PI * 2) / bars;

      for (let i = 0; i < bars; i++) {
        const value = dataArray[i * 2] || 0;
        const barHeight = (value / 255) * 100 + 10;
        const angle = i * step;

        const x1 = centerX + Math.cos(angle) * radius;
        const y1 = centerY + Math.sin(angle) * radius;
        const x2 = centerX + Math.cos(angle) * (radius + barHeight);
        const y2 = centerY + Math.sin(angle) * (radius + barHeight);

        const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
        if (theme === 'dark') {
          gradient.addColorStop(0, '#6366f1'); // Indigo
          gradient.addColorStop(1, '#a855f7'); // Purple
        } else {
          gradient.addColorStop(0, '#4f46e5');
          gradient.addColorStop(1, '#9333ea');
        }

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Inner glowing core - pulses with speaking
      const avg = dataArray.reduce((a, b) => a + b) / bufferLength;
      ctx.beginPath();
      ctx.arc(centerX, centerY, (avg / 255) * 50 + 20, 0, 2 * Math.PI);
      ctx.fillStyle = theme === 'dark' ? 'rgba(99, 102, 241, 0.5)' : 'rgba(99, 102, 241, 0.3)';
      ctx.fill();

      // Connecting Animation Ring
      if (status === 'connecting') {
         ctx.beginPath();
         const time = Date.now() / 1000;
         ctx.arc(centerX, centerY, radius + 20, time % (Math.PI * 2), (time + 1.5) % (Math.PI * 2));
         ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.2)';
         ctx.lineWidth = 2;
         ctx.stroke();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, [isOpen, theme, status]); 

  const startSession = async () => {
    setStatus('connecting');
    setErrorMessage('');
    
    try {
      const ai = getAIInstance();
      
      // 1. Explicitly Request Mic Permission FIRST
      let mediaStream: MediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ 
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                sampleRate: 16000
            } 
        });
      } catch (micError: any) {
        console.error("Mic Permission Error:", micError);
        if (micError.name === 'NotAllowedError' || micError.name === 'PermissionDeniedError') {
             setErrorMessage("Akses mikrofon ditolak. Mohon izinkan akses di pengaturan browser.");
        } else if (micError.name === 'NotFoundError') {
             setErrorMessage("Tidak ada perangkat mikrofon yang ditemukan.");
        } else {
             setErrorMessage("Gagal mengakses mikrofon: " + micError.message);
        }
        setStatus('error');
        return; // Stop execution
      }

      // Audio Setup
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const analyser = outputCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.5; // Smoother visual
      
      inputContextRef.current = inputCtx;
      outputContextRef.current = outputCtx;
      analyserRef.current = analyser;

      streamRef.current = mediaStream;

      const outputNode = outputCtx.createGain();
      outputNode.connect(analyser); // Connect output to visualizer
      analyser.connect(outputCtx.destination); // Connect visualizer to speakers

      // --- CONFIGURATION FOR HIGH INTELLIGENCE & LOW LATENCY ---
      const sessionPromise = ai.live.connect({
        model: 'gemini-3.1-flash-live-preview', // Fastest model
        config: {
          responseModalities: [Modality.AUDIO],
          tools: [{ googleSearch: {} }], // Enable Real-time Data Accuracy
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }, 
          },
          systemInstruction: `
            ${IDENTITY_RULES}

            CRITICAL PERFORMANCE RULES (ULTRA-LOW LATENCY):
            1. Jawab dengan SANGAT CEPAT, SINGKAT, dan PADAT. Maksimal 1-2 kalimat pendek untuk respon awal.
            2. Jangan gunakan basa-basi panjang. Langsung ke inti jawaban.
            3. Gunakan gaya bahasa lisan yang natural, santai, namun SANGAT HUMBLE (rendah hati, sopan, dan ramah).
            4. Jika user bertanya data terkini (harga saham, berita, cuaca), GUNAKAN Google Search Tool segera.
            
            PERSONALITY (HUMBLE & FAST):
            - Humble: Selalu bersikap membantu, tidak menggurui, dan menghargai user. Gunakan sapaan sopan namun akrab (seperti "Kak", "Mas", atau "Mbak"). Contoh: "Tentu Kak, ini hasilnya..." atau "Maaf kalau salah, tapi menurutku..."
            - Emosional & Relatable: Tunjukkan empati, tertawa kecil jika suasana santai, dan jadilah pendengar yang baik.
            - Jujur & Cepat Tanggap: Jika butuh waktu berpikir atau mencari data, langsung katakan dengan cepat "Sebentar ya Kak, aku cek dulu..." agar user tidak merasa menunggu lama.
          `,
        },
        callbacks: {
          onopen: () => {
            setStatus('listening');
            console.log("Session Opened - High Performance Mode");

            // Input Streaming Logic
            const source = inputCtx.createMediaStreamSource(mediaStream);
            // ULTRA-LOW LATENCY BUFFER: 1024 instead of 2048/4096. 
            // 1024 samples @ 16kHz = ~64ms latency. 
            const scriptProcessor = inputCtx.createScriptProcessor(1024, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              
              const int16 = new Int16Array(inputData.length);
                for (let i = 0; i < inputData.length; i++) {
                    int16[i] = inputData[i] * 32768;
                }
                
                const base64Data = btoa(String.fromCharCode(...new Uint8Array(int16.buffer)));

              sessionPromise.then((session) => {
                 session.sendRealtimeInput({
                    audio: {
                        mimeType: 'audio/pcm;rate=16000',
                        data: base64Data
                    }
                 });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
            scriptProcessorRef.current = scriptProcessor;
          },
          onmessage: (msg: LiveServerMessage) => {
            
            // 1. HANDLING INTERRUPTION (CRITICAL FOR LATENCY FEEL)
            // If the model detects the user started speaking again, it sends an interruption signal.
            // We must clear the current audio queue immediately.
            const interrupted = msg.serverContent?.interrupted;
            if (interrupted) {
                console.log("Interrupted by user - Clearing Audio Queue");
                
                // Stop all currently playing sources
                sourcesRef.current.forEach((source) => {
                    try { source.stop(); } catch(e) {}
                });
                sourcesRef.current.clear();
                
                // Reset time cursor
                if (outputContextRef.current) {
                    nextStartTimeRef.current = outputContextRef.current.currentTime;
                }
                setStatus('listening');
                return; // Stop processing this chunk
            }

            // 2. Handling Audio Output
            const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
               setStatus('speaking');
               const audioBuffer = decodeAudioData(
                 base64ToUint8Array(base64Audio),
                 outputCtx,
                 24000,
                 1
               );

               // Ensure we don't schedule in the past, but keep it tight
               const currentTime = outputCtx.currentTime;
               if (nextStartTimeRef.current < currentTime) {
                   nextStartTimeRef.current = currentTime;
               }

               const source = outputCtx.createBufferSource();
               source.buffer = audioBuffer;
               source.connect(outputNode);
               source.start(nextStartTimeRef.current);
               
               nextStartTimeRef.current += audioBuffer.duration;
               
               source.onended = () => {
                  sourcesRef.current.delete(source);
                  if (sourcesRef.current.size === 0) {
                      setStatus('listening'); 
                  }
               };
               sourcesRef.current.add(source);
            }
          },
          onclose: () => {
            console.log("Session Closed");
          },
          onerror: (err) => {
            console.error("Session Error", err);
            setErrorMessage("Koneksi terputus. Coba refresh.");
            setStatus('error');
          }
        }
      });

      sessionRef.current = sessionPromise;

    } catch (e: any) {
      console.error("Failed to start voice session", e);
      setErrorMessage("Gagal inisialisasi: " + (e.message || "Unknown error"));
      setStatus('error');
    }
  };

  const cleanup = () => {
    if (introAudioRef.current) {
        introAudioRef.current.pause();
        introAudioRef.current.currentTime = 0;
    }
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
    }
    if (inputContextRef.current && inputContextRef.current.state !== 'closed') {
        inputContextRef.current.close();
    }
    if (outputContextRef.current && outputContextRef.current.state !== 'closed') {
        outputContextRef.current.close();
    }
    
    if (sessionRef.current) {
        sessionRef.current.then((s: any) => {
            if (s.close) s.close();
        }).catch(() => {});
    }

    nextStartTimeRef.current = 0;
    sourcesRef.current.clear();
  };

  const handleRetry = () => {
      cleanup();
      startSession();
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-[70] flex flex-col items-center justify-center backdrop-blur-xl animate-in fade-in duration-500 ${
       theme === 'dark' ? 'bg-black/90' : 'bg-white/90'
    }`}>
      
      {/* Close Button */}
      <button 
        onClick={onClose}
        className={`absolute top-6 right-6 p-3 rounded-full transition-all hover:scale-110 ${
            theme === 'dark' ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
        }`}
      >
        <X size={24} />
      </button>

      {/* Visualizer Canvas Area */}
      <div className="relative w-full max-w-lg aspect-square flex items-center justify-center">
         <canvas 
            ref={canvasRef} 
            width={600} 
            height={600} 
            className={`w-full h-full transition-opacity duration-500 ${status === 'error' ? 'opacity-20' : 'opacity-100'}`}
         />
         
         {/* Center Icon based on Status */}
         <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {status === 'connecting' && <Activity className="w-12 h-12 text-indigo-500 animate-pulse" />}
            {status === 'error' && <MicOff className="w-16 h-16 text-red-500/80" />}
         </div>
      </div>

      {/* Status Text & Controls */}
      <div className="mt-8 text-center space-y-4 max-w-md px-6">
         <h2 className={`text-2xl font-semibold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'} ${status === 'error' ? 'text-red-500' : ''}`}>
            {status === 'listening' ? 'Alin Mendengarkan...' : 
             status === 'speaking' ? 'Alin Berbicara...' : 
             status === 'connecting' ? 'Menghubungkan ke Lab...' : 'Terputus'}
         </h2>
         
         <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
            {errorMessage || (
                status === 'listening' 
                ? 'Ngobrol santai saja, Alin siap bantu cari data akurat.' 
                : 'Mode Live Research Aktif'
            )}
         </p>

         {/* Retry Button if Error */}
         {status === 'error' && (
             <button 
                onClick={handleRetry}
                className="flex items-center gap-2 mx-auto px-6 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors shadow-[0_8px_30px_rgb(0,0,0,0.04)] shadow-indigo-500/30"
             >
                <RefreshCw size={16} /> Coba Lagi
             </button>
         )}
      </div>
      
      {/* Indicator (Only show if no error) */}
      {status !== 'error' && (
          <div className="mt-8 flex items-center gap-4">
             <div className={`px-4 py-2 rounded-full flex items-center gap-2 text-[13px] font-semibold transition-all duration-300 ${
                status === 'listening' 
                    ? 'bg-red-500/10 text-red-500 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]' 
                    : 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
             }`}>
                 <div className={`w-2 h-2 rounded-full ${status === 'listening' ? 'bg-red-500 animate-pulse' : 'bg-indigo-500'}`}></div>
                 {status === 'listening' ? 'Live Input' : 'Voice Output'}
             </div>
             
             {/* High Performance Badge */}
             <div className={`px-3 py-2 rounded-full flex items-center gap-1.5 text-[13px] font-semibold tracking-wide ${
                 theme === 'dark' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
             }`}>
                 <Zap size={12} fill="currentColor" />
                 <span>Low Latency</span>
             </div>
          </div>
      )}

    </div>
  );
};
