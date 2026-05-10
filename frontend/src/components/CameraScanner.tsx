import { useRef, useState, useCallback, useEffect } from 'react';
import { useOcr } from '../hooks/useOcr';

interface CameraScannerProps {
  onResult: (immatriculation: string) => void;
  onClose: () => void;
}

export function CameraScanner({ onResult, onClose }: CameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const { isScanning, ocrProgress, ocrError, scanImage } = useOcr();

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError("Impossible d'accéder à la caméra. Vérifiez les permissions.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  const capture = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsCapturing(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    // Enhance contrast for better OCR
    ctx.filter = 'contrast(1.4) brightness(1.1)';
    ctx.drawImage(canvas, 0, 0);

    const imageData = canvas.toDataURL('image/jpeg', 0.95);
    stopCamera();

    const result = await scanImage(imageData);
    setIsCapturing(false);

    if (result && result.length >= 2) {
      onResult(result);
    }
  }, [scanImage, stopCamera, onResult]);

  const handleClose = useCallback(() => {
    stopCamera();
    onClose();
  }, [stopCamera, onClose]);

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <span style={styles.title}>📷 Scanner l'immatriculation</span>
          <button onClick={handleClose} style={styles.closeBtn}>✕</button>
        </div>

        {cameraError ? (
          <div style={styles.error}>
            <span>⚠️ {cameraError}</span>
            <p style={styles.errorHint}>Utilisez la saisie manuelle à la place.</p>
          </div>
        ) : isScanning ? (
          <div style={styles.scanningState}>
            <div style={styles.progressBar}>
              <div style={{ ...styles.progressFill, width: `${ocrProgress}%` }} />
            </div>
            <p style={styles.scanningText}>Analyse en cours... {ocrProgress}%</p>
          </div>
        ) : isCapturing ? (
          <div style={styles.scanningState}>
            <p style={styles.scanningText}>Capture...</p>
          </div>
        ) : (
          <>
            <div style={styles.videoWrapper}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={styles.video}
              />
              <div style={styles.scanFrame}>
                <div style={styles.corner} />
              </div>
              <p style={styles.hint}>Centrez la plaque d'immatriculation</p>
            </div>
            <button onClick={capture} style={styles.captureBtn}>
              📸 Capturer
            </button>
          </>
        )}

        {ocrError && (
          <div style={styles.ocrError}>
            ⚠️ OCR: {ocrError}
          </div>
        )}

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.85)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: '1rem',
  },
  modal: {
    background: '#1a1a2e',
    borderRadius: '16px',
    padding: '1.5rem',
    width: '100%', maxWidth: '480px',
    border: '1px solid rgba(255,255,255,0.1)',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: '1rem',
  },
  title: { color: '#fff', fontFamily: "'Barlow Condensed', sans-serif", fontSize: '1.3rem', fontWeight: 700 },
  closeBtn: {
    background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff',
    width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer',
    fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  videoWrapper: { position: 'relative', borderRadius: '12px', overflow: 'hidden', marginBottom: '1rem' },
  video: { width: '100%', display: 'block', borderRadius: '12px' },
  scanFrame: {
    position: 'absolute', inset: '20%', border: '2px solid #00d4ff',
    borderRadius: '8px', boxShadow: '0 0 0 9999px rgba(0,0,0,0.3)',
  },
  corner: {},
  hint: {
    position: 'absolute', bottom: '8px', left: 0, right: 0,
    textAlign: 'center', color: '#00d4ff', fontSize: '0.75rem', margin: 0,
    textShadow: '0 1px 4px rgba(0,0,0,0.8)',
  },
  captureBtn: {
    width: '100%', padding: '0.875rem',
    background: 'linear-gradient(135deg, #00d4ff, #0099cc)',
    border: 'none', borderRadius: '10px', color: '#fff',
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer',
    letterSpacing: '0.05em',
  },
  scanningState: {
    padding: '2rem', textAlign: 'center',
  },
  progressBar: {
    background: 'rgba(255,255,255,0.1)', borderRadius: '4px',
    height: '6px', overflow: 'hidden', marginBottom: '1rem',
  },
  progressFill: {
    background: '#00d4ff', height: '100%', borderRadius: '4px',
    transition: 'width 0.3s ease',
  },
  scanningText: { color: '#aaa', margin: 0 },
  error: {
    padding: '1.5rem', textAlign: 'center', color: '#ff6b6b',
  },
  errorHint: { color: '#aaa', fontSize: '0.85rem', marginTop: '0.5rem' },
  ocrError: {
    marginTop: '0.75rem', padding: '0.75rem',
    background: 'rgba(255,100,100,0.1)', borderRadius: '8px',
    color: '#ff9999', fontSize: '0.85rem',
  },
};
