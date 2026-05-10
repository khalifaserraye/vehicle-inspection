import type { CheckVehicleResponse } from '../types';

interface ResultCardProps {
  result: CheckVehicleResponse;
}

export function ResultCard({ result }: ResultCardProps) {
  const isInspect = result.inspect;

  return (
    <div style={{
      ...styles.card,
      background: isInspect
        ? 'linear-gradient(135deg, #0d3320, #0a2218)'
        : 'linear-gradient(135deg, #3d0a0a, #200505)',
      border: `2px solid ${isInspect ? '#00c853' : '#ff1744'}`,
      boxShadow: isInspect
        ? '0 0 40px rgba(0,200,83,0.25), 0 8px 32px rgba(0,0,0,0.4)'
        : '0 0 40px rgba(255,23,68,0.25), 0 8px 32px rgba(0,0,0,0.4)',
    }}>
      <div style={styles.statusRow}>
        <span style={styles.icon}>{isInspect ? '✅' : '🚫'}</span>
        <span style={{
          ...styles.verdict,
          color: isInspect ? '#00e676' : '#ff5252',
        }}>
          {result.message}
        </span>
      </div>

      {result.vehicle && (
        <div style={styles.vehicleInfo}>
          <div style={styles.divider} />
          <div style={styles.infoGrid}>
            <InfoRow label="Marque" value={result.vehicle.marque} />
            <InfoRow label="Modèle" value={result.vehicle.modele} />
            <InfoRow label="Immatriculation" value={result.vehicle.immatriculation} highlight />
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div style={styles.infoRow}>
      <span style={styles.label}>{label}</span>
      <span style={highlight ? styles.valueHighlight : styles.value}>{value}</span>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    borderRadius: '16px',
    padding: '2rem',
    marginTop: '1.5rem',
    animation: 'fadeSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  statusRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  icon: { fontSize: '2.5rem' },
  verdict: {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: 'clamp(1.4rem, 4vw, 2rem)',
    fontWeight: 800,
    letterSpacing: '0.05em',
    lineHeight: 1.1,
  },
  vehicleInfo: { marginTop: '1rem' },
  divider: {
    height: '1px',
    background: 'rgba(255,255,255,0.1)',
    margin: '1rem 0',
  },
  infoGrid: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.5rem 0',
  },
  label: {
    color: 'rgba(255,255,255,0.5)',
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  value: {
    color: '#fff',
    fontFamily: "'Inter', sans-serif",
    fontWeight: 600,
    fontSize: '1rem',
  },
  valueHighlight: {
    color: '#fff',
    fontFamily: "'Barlow Condensed', sans-serif",
    fontWeight: 700,
    fontSize: '1.3rem',
    letterSpacing: '0.08em',
  },
};
