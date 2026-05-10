import { useState, useRef, useCallback } from 'react';

interface UseOcrResult {
  isScanning: boolean;
  ocrProgress: number;
  ocrError: string | null;
  scanImage: (imageData: string) => Promise<string | null>;
}

export function useOcr(): UseOcrResult {
  const [isScanning, setIsScanning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const workerRef = useRef<unknown>(null);

  const scanImage = useCallback(async (imageData: string): Promise<string | null> => {
    setIsScanning(true);
    setOcrProgress(0);
    setOcrError(null);

    try {
      const Tesseract = await import('tesseract.js');

      if (!workerRef.current) {
        const worker = await Tesseract.createWorker('fra', 1, {
          logger: (m: { status: string; progress: number }) => {
            if (m.status === 'recognizing text') {
              setOcrProgress(Math.round(m.progress * 100));
            }
          },
        });
        await worker.setParameters({
          tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-',
        });
        workerRef.current = worker;
      }

      const worker = workerRef.current as { recognize: (img: string) => Promise<{ data: { text: string } }> };
      const result = await worker.recognize(imageData);
      const rawText = result.data.text;

      const cleaned = extractImmatriculation(rawText);
      return cleaned;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur OCR inconnue';
      setOcrError(msg);
      return null;
    } finally {
      setIsScanning(false);
      setOcrProgress(100);
    }
  }, []);

  return { isScanning, ocrProgress, ocrError, scanImage };
}

function extractImmatriculation(raw: string): string {
  const cleaned = raw
    .toUpperCase()
    .replace(/[^A-Z0-9\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Pattern français AA-000-AA
  const frMatch = cleaned.match(/\b[A-Z]{2}[-\s]?\d{3}[-\s]?[A-Z]{2}\b/);
  if (frMatch) {
    return frMatch[0].replace(/\s/g, '-').replace(/--+/g, '-');
  }

  // Pattern ancien XX-000-XX ou département
  const oldMatch = cleaned.match(/\b[A-Z0-9]{2,4}[-\s]?\d{2,4}[-\s]?[A-Z]{2,3}\b/);
  if (oldMatch) {
    return oldMatch[0].replace(/\s/g, '-').replace(/--+/g, '-');
  }

  return cleaned.split('\n')[0].trim();
}
