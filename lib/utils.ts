import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateFileName(jenis: string, judul: string, extension: string): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  const timestamp = `${year}${month}${day}`;
  
  // Clean strings
  const safeJenis = jenis.replace(/[^a-zA-Z0-9_\- ]/g, '').trim();
  const safeJudul = judul.replace(/[^a-zA-Z0-9_\- ]/g, '').trim().substring(0, 30);
  
  // Expected format: [jenis dokumen]-[judul singkat]-[waktu].extension
  return `${safeJenis}-${safeJudul}-${timestamp}.${extension}`;
}

export function encodeAlinlabsData(data: any): string {
  // Try to obfuscate slightly so it's not immediately readable plain JSON
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}

export function decodeAlinlabsData(encodedString: string): any {
  try {
    // Try checking if it's base64 encoded
    const decoded = decodeURIComponent(escape(atob(encodedString)));
    return JSON.parse(decoded);
  } catch (e) {
    // Fallback if it's just raw JSON
    return JSON.parse(encodedString);
  }
}

export async function downloadFileAs(filename: string, content: string | Blob, mimeType: string = 'application/octet-stream') {
  try {
    let isIframe = false;
    try {
      isIframe = window.self !== window.top;
    } catch (e) {
      isIframe = true;
    }

    if (!isIframe && 'showSaveFilePicker' in window) {
      const extension = filename.split('.').pop() || '';
      const opts = {
        suggestedName: filename,
        types: [{
          description: extension === 'png' ? 'Image File' : extension === 'alinlabs' ? 'Alinlabs Data' : 'Document',
          accept: {[mimeType]: ['.' + extension]},
        }],
      };
      // @ts-ignore
      const handle = await window.showSaveFilePicker(opts);
      const writable = await handle.createWritable();
      
      let dataToWrite: any = content;
      if (typeof content === 'string' && content.startsWith('data:')) {
         const res = await fetch(content);
         dataToWrite = await res.blob();
      } else if (typeof content === 'string') {
         dataToWrite = new Blob([content], { type: mimeType });
      }

      await writable.write(dataToWrite);
      await writable.close();
      return;
    }
  } catch (err: any) {
    if (err.name === 'AbortError') return; // User cancelled
    console.error('File Picker error:', err);
  }

  // Fallback
  let url = '';
  if (typeof content === 'string' && content.startsWith('data:')) {
     url = content;
  } else {
     const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
     url = URL.createObjectURL(blob);
  }
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  if (!(typeof content === 'string' && content.startsWith('data:'))) {
    setTimeout(() => URL.revokeObjectURL(url), 100);
  }
}
