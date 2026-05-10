import { useState, useCallback, useEffect, useRef } from 'react';
import { vehicleApi } from '../services/api';
import type { VehicleRecord } from '../types';

export function ManagePage() {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadVehicles = useCallback(async () => {
    try {
      const data = await vehicleApi.getAll();
      setVehicles(data.vehicles);
      setTotal(data.total);
      setLastUpdated(data.lastUpdated);
    } catch (err) {
      console.error('Erreur chargement:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const handleUpload = useCallback(async (file: File) => {
    setUploading(true);
    setUploadMsg(null);
    try {
      const res = await vehicleApi.upload(file);
      setUploadMsg({
        type: 'success',
        text: `✅ ${res.vehiclesLoaded} véhicule(s) chargé(s) depuis "${res.filename}"`,
      });
      await loadVehicles();
    } catch (err) {
      setUploadMsg({
        type: 'error',
        text: `❌ ${err instanceof Error ? err.message : 'Erreur lors de l\'upload'}`,
      });
    } finally {
      setUploading(false);
    }
  }, [loadVehicles]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  }, [handleUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }, [handleUpload]);

  const filtered = vehicles.filter((v) => {
    const q = search.toLowerCase();
    return (
      v.immatriculation.toLowerCase().includes(q) ||
      v.marque.toLowerCase().includes(q) ||
      v.modele.toLowerCase().includes(q)
    );
  });

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h2 style={styles.title}>Gestion du fichier Excel</h2>

        {/* Stats */}
        <div style={styles.statsRow}>
          <div style={styles.stat}>
            <span style={styles.statNum}>{total}</span>
            <span style={styles.statLabel}>véhicules interdits</span>
          </div>
          {lastUpdated && (
            <div style={styles.stat}>
              <span style={styles.statNum}>🕐</span>
              <span style={styles.statLabel}>Mis à jour : {formatDate(lastUpdated)}</span>
            </div>
          )}
        </div>

        {/* Upload zone */}
        <div
          style={styles.dropZone}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xlsm,.xls"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          {uploading ? (
            <div style={styles.uploadingState}>
              <span style={styles.uploadIcon}>⟳</span>
              <p style={styles.uploadText}>Chargement en cours...</p>
            </div>
          ) : (
            <>
              <span style={styles.uploadIcon}>📁</span>
              <p style={styles.uploadText}>
                Glissez votre fichier <strong>flex.xlsm</strong> ici
              </p>
              <p style={styles.uploadSub}>ou cliquez pour parcourir (.xlsx, .xlsm, .xls)</p>
            </>
          )}
        </div>

        {uploadMsg && (
          <div style={{
            ...styles.uploadMsg,
            background: uploadMsg.type === 'success'
              ? 'rgba(0,200,83,0.1)'
              : 'rgba(255,23,68,0.1)',
            borderColor: uploadMsg.type === 'success' ? '#00c853' : '#ff1744',
            color: uploadMsg.type === 'success' ? '#00e676' : '#ff5252',
          }}>
            {uploadMsg.text}
          </div>
        )}

        {/* Table */}
        <div style={styles.tableSection}>
          <div style={styles.tableHeader}>
            <h3 style={styles.tableTitle}>Véhicules interdits à l'inspection</h3>
            {total > 0 && (
              <input
                type="text"
                placeholder="Filtrer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={styles.searchInput}
              />
            )}
          </div>

          {loading ? (
            <p style={styles.emptyMsg}>Chargement...</p>
          ) : total === 0 ? (
            <div style={styles.emptyState}>
              <p style={styles.emptyMsg}>📂 Aucun fichier chargé</p>
              <p style={styles.emptySub}>Uploadez un fichier Excel pour commencer</p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>#</th>
                    <th style={styles.th}>Marque</th>
                    <th style={styles.th}>Modèle</th>
                    <th style={styles.th}>Immatriculation</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((v, i) => (
                    <tr key={v.immatriculation} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                      <td style={styles.tdNum}>{i + 1}</td>
                      <td style={styles.td}>{v.marque}</td>
                      <td style={styles.td}>{v.modele}</td>
                      <td style={styles.tdImmat}>{v.immatriculation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <p style={styles.emptyMsg}>Aucun résultat pour "{search}"</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: '2rem 1rem', maxWidth: '800px', margin: '0 auto' },
  container: {},
  title: {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '2rem', fontWeight: 800,
    color: '#fff', margin: '0 0 1.5rem 0',
    letterSpacing: '0.02em',
  },
  statsRow: {
    display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap',
  },
  stat: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    padding: '1rem 1.5rem',
    display: 'flex', flexDirection: 'column', gap: '0.25rem',
  },
  statNum: {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '2rem', fontWeight: 800, color: '#00d4ff',
  },
  statLabel: {
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase', letterSpacing: '0.1em',
  },
  dropZone: {
    border: '2px dashed rgba(255,255,255,0.2)',
    borderRadius: '16px',
    padding: '2.5rem',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'border-color 0.2s, background 0.2s',
    marginBottom: '1rem',
    background: 'rgba(255,255,255,0.02)',
  },
  uploadIcon: { fontSize: '2.5rem', display: 'block', marginBottom: '0.75rem' },
  uploadText: {
    color: '#fff', fontFamily: "'Inter', sans-serif",
    fontSize: '1rem', margin: '0 0 0.25rem 0',
  },
  uploadSub: {
    color: 'rgba(255,255,255,0.4)', fontFamily: "'Inter', sans-serif",
    fontSize: '0.8rem', margin: 0,
  },
  uploadingState: { padding: '1rem' },
  uploadMsg: {
    padding: '0.875rem 1rem',
    borderRadius: '10px',
    border: '1px solid',
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.9rem',
    marginBottom: '1.5rem',
  },
  tableSection: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    overflow: 'hidden',
    marginTop: '1.5rem',
  },
  tableHeader: {
    padding: '1rem 1.5rem',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    flexWrap: 'wrap', gap: '0.75rem',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
  },
  tableTitle: {
    fontFamily: "'Inter', sans-serif", fontWeight: 600,
    fontSize: '0.9rem', color: '#fff', margin: 0,
  },
  searchInput: {
    padding: '0.5rem 0.75rem',
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '8px',
    color: '#fff', fontFamily: "'Inter', sans-serif",
    fontSize: '0.85rem', outline: 'none', width: '180px',
  },
  tableWrapper: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    padding: '0.75rem 1.25rem', textAlign: 'left',
    fontFamily: "'Inter', sans-serif", fontSize: '0.7rem',
    fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em',
    color: 'rgba(255,255,255,0.4)',
  },
  trEven: { background: 'transparent' },
  trOdd: { background: 'rgba(255,255,255,0.025)' },
  td: {
    padding: '0.75rem 1.25rem',
    fontFamily: "'Inter', sans-serif", fontSize: '0.9rem',
    color: 'rgba(255,255,255,0.85)',
    borderTop: '1px solid rgba(255,255,255,0.04)',
  },
  tdNum: {
    padding: '0.75rem 1.25rem',
    fontFamily: "'Inter', sans-serif", fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.3)',
    borderTop: '1px solid rgba(255,255,255,0.04)',
  },
  tdImmat: {
    padding: '0.75rem 1.25rem',
    fontFamily: "'Barlow Condensed', sans-serif", fontSize: '1rem',
    fontWeight: 700, color: '#00d4ff', letterSpacing: '0.08em',
    borderTop: '1px solid rgba(255,255,255,0.04)',
  },
  emptyState: { padding: '3rem', textAlign: 'center' },
  emptyMsg: {
    fontFamily: "'Inter', sans-serif", fontSize: '0.9rem',
    color: 'rgba(255,255,255,0.4)', margin: '0 0 0.5rem 0', textAlign: 'center',
  },
  emptySub: {
    fontFamily: "'Inter', sans-serif", fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.25)', margin: 0,
  },
};
