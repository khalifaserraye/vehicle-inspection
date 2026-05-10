import { useState, useCallback } from 'react';
import { vehicleApi } from '../services/api';
import { CameraScanner } from '../components/CameraScanner';
import { ResultCard } from '../components/ResultCard';
import type { CheckVehicleResponse } from '../types';

export function CheckPage() {
  const [immat, setImmat] = useState('');
  const [result, setResult] = useState<CheckVehicleResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const PLATE_REGEX = /^[A-Z]{2}-\d{3}-[A-Z]{2}$/;
  const handleCheck = useCallback(async (value?: string) => {
    const plate = (value ?? immat).trim().toUpperCase();

    if (!plate) {
      setError("Saisissez une immatriculation");
      return;
    }

    // ✅ Validation format XX-000-XX
    if (!PLATE_REGEX.test(plate)) {
      setError("Format invalide : XX-000-XX");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await vehicleApi.check(plate);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  }, [immat]);

  const handleScanResult = useCallback((detected: string) => {
    setShowCamera(false);
    const plate = detected.trim().toUpperCase();
    setImmat(plate);
    setResult(null);
    setError(null);
    handleCheck(plate);
  }, [handleCheck]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleCheck();
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          {/* <div style={styles.badge}>CONTRÔLE TECHNIQUE</div> */}
          <h1 style={styles.title}>Vérification<br />d'immatriculation</h1>
          <p style={styles.subtitle}>
            Saisissez ou scannez une plaque pour savoir si le véhicule doit être inspecté
          </p>
        </div>

        <div style={styles.inputRow}>
          <input
            type="text"
            value={immat}
            onChange={(e) => {
              setImmat(e.target.value.toUpperCase());
              setResult(null);
              setError(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder="ex : AB-123-CD"
            style={styles.input}
            autoCapitalize="characters"
            spellCheck={false}
          />
          <button
            onClick={() => setShowCamera(true)}
            style={styles.cameraBtn}
            title="Scanner avec la caméra"
          >
            📷
          </button>
        </div>

        {error && <p style={styles.errorMsg}>⚠️ {error}</p>}

        <button
          onClick={() => handleCheck()}
          disabled={loading || !immat.trim()}
          style={{
            ...styles.checkBtn,
            opacity: loading || !immat.trim() ? 0.6 : 1,
          }}
        >
          {loading ? (
            <span style={styles.spinner}>⟳ Vérification...</span>
          ) : (
            '→ VÉRIFIER'
          )}
        </button>

        {result && <ResultCard result={result} />}
      </div>

      {showCamera && (
        <CameraScanner
          onResult={handleScanResult}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    padding: '2rem 1rem',
  },
  card: {
    width: '100%',
    maxWidth: '520px',
  },
  header: {
    marginBottom: '2rem',
  },
  badge: {
    display: 'inline-block',
    background: 'rgba(0, 212, 255, 0.15)',
    color: '#00d4ff',
    padding: '0.25rem 0.75rem',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: 600,
    letterSpacing: '0.15em',
    marginBottom: '1rem',
    fontFamily: "'Inter', sans-serif",
    border: '1px solid rgba(0, 212, 255, 0.3)',
  },
  title: {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: 'clamp(2.5rem, 8vw, 3.5rem)',
    fontWeight: 800,
    color: '#ffffff',
    lineHeight: 1,
    margin: '0 0 0.75rem 0',
    letterSpacing: '-0.01em',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.9rem',
    lineHeight: 1.5,
    margin: 0,
  },
  inputRow: {
    display: 'flex',
    gap: '0.75rem',
    marginBottom: '0.75rem',
  },
  input: {
    flex: 1,
    padding: '1rem 1.25rem',
    fontSize: '1.4rem',
    fontFamily: "'Barlow Condensed', sans-serif",
    fontWeight: 700,
    letterSpacing: '0.12em',
    background: 'rgba(255,255,255,0.06)',
    border: '1.5px solid rgba(255,255,255,0.15)',
    borderRadius: '12px',
    color: '#ffffff',
    outline: 'none',
    transition: 'border-color 0.2s',
    textTransform: 'uppercase',
  },
  cameraBtn: {
    padding: '0 1.25rem',
    background: 'rgba(0, 212, 255, 0.1)',
    border: '1.5px solid rgba(0, 212, 255, 0.3)',
    borderRadius: '12px',
    fontSize: '1.5rem',
    cursor: 'pointer',
    transition: 'background 0.2s',
    flexShrink: 0,
  },
  checkBtn: {
    width: '100%',
    padding: '1.1rem',
    background: 'linear-gradient(135deg, #0099ff, #0066cc)',
    border: 'none',
    borderRadius: '12px',
    color: '#ffffff',
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '1.2rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    cursor: 'pointer',
    transition: 'opacity 0.2s, transform 0.1s',
    marginBottom: '0.25rem',
  },
  errorMsg: {
    color: '#ff7070',
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.85rem',
    marginBottom: '0.75rem',
    padding: '0.75rem',
    background: 'rgba(255,100,100,0.08)',
    borderRadius: '8px',
    border: '1px solid rgba(255,100,100,0.2)',
  },
  spinner: {
    display: 'inline-block',
    animation: 'spin 1s linear infinite',
  },
};
