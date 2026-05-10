import { useState } from 'react';
import { CheckPage } from './pages/CheckPage';
import { ManagePage } from './pages/ManagePage';

type Tab = 'check' | 'manage';

export default function App() {
  const [tab, setTab] = useState<Tab>('check');

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          background: #0d0d1a;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
        }
        #root {
          min-height: 100vh;
          background:
            radial-gradient(ellipse at 20% 10%, rgba(0, 80, 160, 0.15) 0%, transparent 60%),
            radial-gradient(ellipse at 80% 80%, rgba(100, 0, 200, 0.1) 0%, transparent 60%),
            #0d0d1a;
        }
        input:focus {
          border-color: rgba(0, 212, 255, 0.6) !important;
          box-shadow: 0 0 0 3px rgba(0, 212, 255, 0.1);
        }
        button:active { transform: scale(0.98); }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 3px; }
      `}</style>

      <nav style={styles.nav}>
        <div style={styles.navInner}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>🚗</span>
            <span style={styles.logoText}>InspectAuto</span>
          </div>
          <div style={styles.tabs}>
            <button
              onClick={() => setTab('check')}
              style={{ ...styles.tab, ...(tab === 'check' ? styles.tabActive : {}) }}
            >
              Vérification
            </button>
            <button
              onClick={() => setTab('manage')}
              style={{ ...styles.tab, ...(tab === 'manage' ? styles.tabActive : {}) }}
            >
              Gestion Excel
            </button>
          </div>
        </div>
      </nav>

      <main style={styles.main}>
        {tab === 'check' ? <CheckPage /> : <ManagePage />}
      </main>
    </>
  );
}

const styles: Record<string, React.CSSProperties> = {
  nav: {
    position: 'sticky', top: 0, zIndex: 100,
    background: 'rgba(13, 13, 26, 0.9)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
  },
  navInner: {
    maxWidth: '900px', margin: '0 auto',
    padding: '0.875rem 1.5rem',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  logoIcon: { fontSize: '1.4rem' },
  logoText: {
    fontFamily: "'Barlow Condensed', sans-serif",
    fontSize: '1.3rem', fontWeight: 800,
    color: '#fff', letterSpacing: '0.04em',
  },
  tabs: {
    display: 'flex', gap: '0.25rem',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '10px', padding: '0.25rem',
  },
  tab: {
    padding: '0.5rem 1.1rem',
    border: 'none', borderRadius: '8px',
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.85rem', fontWeight: 500,
    cursor: 'pointer', transition: 'all 0.2s',
    color: 'rgba(255,255,255,0.5)',
    background: 'transparent',
  },
  tabActive: {
    background: 'rgba(255,255,255,0.12)',
    color: '#fff',
  },
  main: {
    maxWidth: '900px', margin: '0 auto',
  },
};
