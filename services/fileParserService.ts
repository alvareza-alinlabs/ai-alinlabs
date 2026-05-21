import * as pdfjsLib from "pdfjs-dist";
import workerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';
import mammoth from "mammoth/mammoth.browser";
import * as XLSX from "xlsx";
import { createWorker } from "tesseract.js";

// Make sure pdf.worker is configured if needed. 
// We will set it to the worker from bundler
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export async function pdfToText(buffer: ArrayBuffer): Promise<string> {
  const data = new Uint8Array(buffer);
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((item: any) => item.str);
    text += strings.join(" ") + "\n";
  }
  
  // Jika teks kosong, kemungkinan ini adalah PDF hasil scan.
  // Gunakan Tesseract.js (OCR) sebagai fallback untuk 5 halaman pertama.
  if (text.trim().length === 0) {
    console.log("Teks kosong untuk PDF, mencoba fallback dengan OCR...");
    const worker = await createWorker('ind'); // Gunakan bahasa Indonesia
    for (let i = 1; i <= Math.min(pdf.numPages, 5); i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (context) {
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: context, viewport, canvas } as any).promise;
        const { data: { text: pageText } } = await worker.recognize(canvas);
        text += pageText + "\n";
      }
    }
    await worker.terminate();
  }
  
  return text;
}

export async function docxToText(buffer: ArrayBuffer): Promise<string> {
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return result.value;
}

export async function excelToText(buffer: ArrayBuffer): Promise<string> {
  const workbook = XLSX.read(buffer, { type: "array" });
  let result = "";
  workbook.SheetNames.forEach(sheetName => {
    const sheet = workbook.Sheets[sheetName];
    const json = XLSX.utils.sheet_to_json(sheet);
    if (json.length > 0) {
      result += `=== Sheet: ${sheetName} ===\n`;
      result += JSON.stringify(json, null, 2) + "\n\n";
    }
  });
  return result;
}

export async function csvToText(buffer: ArrayBuffer): Promise<string> {
  // We can use the same XLSX library to parse csv
  return excelToText(buffer);
}

export async function imageToText(buffer: ArrayBuffer, mimeType: string): Promise<string> {
  // Convert ArrayBuffer to Blob to create an Image URL
  const blob = new Blob([buffer], { type: mimeType });
  const imageUrl = URL.createObjectURL(blob);
  
  const worker = await createWorker('eng'); // 'eng' or specify language like 'ind' if preferred
  const { data: { text } } = await worker.recognize(imageUrl);
  await worker.terminate();
  URL.revokeObjectURL(imageUrl);
  
  return text;
}

export async function extractTextFromFile(buffer: ArrayBuffer, mimeType: string, filename: string): Promise<string> {
  let extractedText = "";

  if (mimeType.includes("pdf") || filename.toLowerCase().endsWith(".pdf")) {
    extractedText = await pdfToText(buffer);
  } else if (
    mimeType.includes("word") || 
    filename.toLowerCase().endsWith(".docx")
  ) {
    extractedText = await docxToText(buffer);
  } else if (
    mimeType.includes("sheet") || 
    mimeType.includes("excel") || 
    filename.toLowerCase().endsWith(".xlsx") || 
    filename.toLowerCase().endsWith(".xls")
  ) {
    extractedText = await excelToText(buffer);
  } else if (
    mimeType.includes("csv") || 
    filename.toLowerCase().endsWith(".csv")
  ) {
    extractedText = await csvToText(buffer);
  } else if (mimeType.includes("image")) {
    extractedText = await imageToText(buffer, mimeType);
  } else if (mimeType.includes("text/plain")) {
    const decoder = new TextDecoder('utf-8');
    extractedText = decoder.decode(buffer);
  } else {
    throw new Error(`Unsupported file type: ${mimeType} for file ${filename}`);
  }

  // Clean Text
  return extractedText
    .replace(/\s+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();
}
