import { CV_PDF_BASE64 } from './cvPdfFallback.ts';

export const CV_PDF_PATH = '/assets/aistudio/Latest_Software_Developer_CV_5d3cc7ec.pdf';
export const CV_DOWNLOAD_FILENAME = 'Muhire_Bagina_Christian_CV.pdf';

let cachedBlobPromise: Promise<Blob> | null = null;
let cachedObjectUrl: string | null = null;

function isValidPdfHeader(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 4) return false;
  const header = new Uint8Array(buffer, 0, 4);
  // "%PDF" in ASCII: 0x25 0x50 0x44 0x46
  return (
    header[0] === 0x25 &&
    header[1] === 0x50 &&
    header[2] === 0x44 &&
    header[3] === 0x46
  );
}

function createFallbackPdfBlob(): Blob {
  const binaryString = atob(CV_PDF_BASE64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'application/pdf' });
}

export async function getCvPdfBlob(): Promise<Blob> {
  if (!cachedBlobPromise) {
    cachedBlobPromise = (async () => {
      try {
        const response = await fetch(CV_PDF_PATH, { credentials: 'include' });
        if (response.ok) {
          const buffer = await response.arrayBuffer();
          if (isValidPdfHeader(buffer)) {
            return new Blob([buffer], { type: 'application/pdf' });
          }
        }
      } catch {
        // Fallback below handles 403 proxy responses, offline, or iframe cookie restrictions
      }
      return createFallbackPdfBlob();
    })();
  }
  return cachedBlobPromise;
}

export async function getCvPdfObjectUrl(): Promise<string> {
  if (cachedObjectUrl) return cachedObjectUrl;
  const blob = await getCvPdfBlob();
  cachedObjectUrl = URL.createObjectURL(blob);
  return cachedObjectUrl;
}

export async function downloadCvPdf(): Promise<void> {
  const objectUrl = await getCvPdfObjectUrl();
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = CV_DOWNLOAD_FILENAME;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
