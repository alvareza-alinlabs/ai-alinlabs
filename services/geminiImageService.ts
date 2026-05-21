import { getAIInstance } from './geminiService';

// Helper: Convert Blob to Base64
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        if (typeof reader.result === 'string') {
            resolve(reader.result); 
        } else {
            reject(new Error("Failed to convert blob to base64"));
        }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Helper untuk mendeteksi niat membuat GAMBAR
export const isImageGenerationRequest = (text: string): boolean => {
  const lowerText = text.toLowerCase();
  const keywords = [
      'buatkan gambar', 'buat gambar', 'bikin gambar', 'bikinin gambar',
      'generasi gambar', 'generate image', 'create image', 'make an image',
      'lukiskan', 'lukisan', 'gambarkan', 'gambarin', 'ilustrasikan', 'ilustrasi',
      'visualisasikan', 'visualisasi', 
      'foto dari', 'photorealistic',
      'draw', 'sketch', 'design', 'desain'
  ];

  const isRequestingAnalysis = lowerText.includes('jelaskan gambar') || lowerText.includes('analisis gambar') || lowerText.includes('apa maksud gambar');
  return keywords.some(keyword => lowerText.includes(keyword)) && !isRequestingAnalysis;
};

// Helper function untuk mengekstrak gambar dari response generateContent
const extractImageFromContent = (response: any): { text: string, image: string | undefined } => {
  let textPart = "";
  let imagePart = undefined;
  if (response.candidates?.[0]?.content?.parts) {
     for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
           imagePart = part.inlineData.data;
        } else if (part.text) {
           textPart += part.text;
        }
     }
  }
  return { text: textPart, image: imagePart };
};

export const handleImageGeneration = async (
  newMessage: string,
  onChunk: (text: string, image?: string) => void,
  signal?: AbortSignal
): Promise<void> => {
  if (signal?.aborted) return;
  
  if (typeof window !== 'undefined' && window.localStorage.getItem('alinlabs_auth_mode') === 'demo') {
      const demoImgUrl = "/demo/responses/gambar.webp"; // A nice movie poster-ish image
      
      onChunk("Sedang menyiapkan simulasi gambar demo (Flash Engine)...", undefined);
      await new Promise(r => setTimeout(r, 1000));
      onChunk("Berikut adalah simulasi hasil gambar untuk poster film futuristik nusantara terbaik kelas profesional.", demoImgUrl);
      return;
  }
  
  const ai = getAIInstance();
  
  onChunk("Sedang merender visualisasi (Flash Engine)...", undefined);

  let imagePrompt = newMessage;
  if (!isImageGenerationRequest(newMessage)) {
      imagePrompt = `Create an image of ${newMessage}`;
  }

  // ATTEMPT 1: Polllinations AI
  try {
      onChunk("Sedang melukis gambar kualitas super dengan Free AI Engine (Flux)...", undefined);
      const pollUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}?width=1024&height=1024&nologo=true&model=flux`;
      
      const imgRes = await fetch(pollUrl);
      if (!imgRes.ok) throw new Error("Pollinations fetch failed");
      const blob = await imgRes.blob();
      
      const base64DataUrl = await blobToBase64(blob);
      const base64Data = base64DataUrl.split(',')[1];
      
      if (base64Data) {
          onChunk("Visualisasi berhasil (Free AI Engine).", base64Data);
          return;
      }
      throw new Error("Pollinations did not return valid data.");
  } catch (pollError: any) {
      console.warn("Pollinations failed, falling back to Gemini 2.5 Flash Image...", pollError);

      // ATTEMPT 2: Gemini 2.5 Flash Image
      try {
          if (signal?.aborted) return;
          onChunk("Mengalihkan ke Gemini Engine (Free Tier)...", undefined);
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: imagePrompt }] },
            config: {
               imageConfig: { aspectRatio: "1:1" }
            }
          });
          const { text, image } = extractImageFromContent(response);
          if (image) {
              onChunk(text || "Visualisasi berhasil (Gemini Flash).", image);
              return;
          }
          throw new Error("Flash model did not return image data.");

      } catch (flashError: any) {
         console.error("All image generation attempts failed.");
         let errorMsg = "Gagal membuat gambar secara gratis.";
         const errMessage = flashError.message || pollError.message;
         if (errMessage.includes("403")) {
             errorMsg = "Gagal: API Key Anda tidak memiliki izin untuk model Gambar (403), dan server alternatif sibuk.";
         } else {
             errorMsg = `Gagal membuat gambar. (${errMessage})`;
         }
         onChunk(errorMsg, undefined);
         return;
      }
  }
};
