import React, { useState, useEffect } from 'react';
import { Shield, Lock, Zap, Key, Award, Cpu, RefreshCw, AlertCircle } from 'lucide-react';
import VaultTab from './components/VaultTab';
import SimulatorTab from './components/SimulatorTab';
import KeyInspectorTab from './components/KeyInspectorTab';
import AuditReportTab from './components/AuditReportTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('vault');
  const [keys, setKeys] = useState(null);
  const [health, setHealth] = useState(null);
  const [isLoadingKeys, setIsLoadingKeys] = useState(false);

  // Fetch backend health & auto-generate initial keys
  useEffect(() => {
    fetchHealth();
    generateKeys();
  }, []);

  const fetchHealth = async () => {
    try {
      const res = await fetch('http://127.0.0.1:5000/api/health');
      const data = await res.json();
      setHealth(data);
    } catch (err) {
      console.error("Backend offline:", err);
    }
  };

  const generateKeys = async () => {
    setIsLoadingKeys(true);
    try {
      const res = await fetch('http://127.0.0.1:5000/api/pqc/keygen', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setKeys({
          public_key_meta: data.public_key_meta,
          secret_key_meta: data.secret_key_meta
        });
      }
    } catch (err) {
      console.error("Key generation failed:", err);
    } finally {
      setIsLoadingKeys(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Navbar */}
      <header className="glass-panel" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, padding: '16px 32px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          {/* Logo & Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ padding: '10px', background: 'rgba(0, 243, 255, 0.12)', borderRadius: '12px', border: '1px solid rgba(0, 243, 255, 0.3)' }}>
              <Shield size={26} className="glow-text-cyan" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h1 className="font-tech glow-text-cyan" style={{ fontSize: '1.25rem', letterSpacing: '1px' }}>
                  AEGIS-PQC
                </h1>
                <span className="cyber-badge badge-cyan" style={{ fontSize: '0.7rem' }}>HACKHIVE 2.0</span>
                <span className="cyber-badge badge-purple" style={{ fontSize: '0.7rem' }}>SIH READY</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Post-Quantum Cryptographic Vault & Threat Defense Engine
              </p>
            </div>
          </div>

          {/* Backend Health Status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
              <div className="pulse-dot"></div>
              <span style={{ color: 'var(--text-secondary)' }}>
                {health ? `${health.service} (${health.pqc_standard})` : 'Connecting to Core Engine...'}
              </span>
            </div>

            <button 
              className="btn-cyber-secondary" 
              onClick={generateKeys}
              title="Generate New PQC Keys"
              style={{ padding: '8px 14px', fontSize: '0.8rem' }}
            >
              <RefreshCw size={14} className={isLoadingKeys ? 'spin' : ''} />
              {isLoadingKeys ? 'Generating...' : 'New Keys'}
            </button>
          </div>

        </div>
      </header>

      {/* Main Navigation Tabs */}
      <nav style={{ maxWidth: '1280px', margin: '24px auto 0', padding: '0 32px', width: '100%' }}>
        <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
          {[
            { id: 'vault', label: 'PQC Vault & Encryptor', icon: Lock },
            { id: 'simulator', label: 'Shor\'s Quantum Simulator', icon: Zap },
            { id: 'inspector', label: 'Key & Vector Inspector', icon: Key },
            { id: 'audit', label: 'SIH Compliance Report', icon: Award }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`btn-cyber-secondary ${isActive ? 'btn-cyber' : ''}`}
                style={{
                  fontSize: '0.85rem',
                  padding: '10px 20px',
                  borderRadius: '10px'
                }}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Tab Content Container */}
      <main style={{ maxWidth: '1280px', margin: '24px auto 40px', padding: '0 32px', width: '100%', flex: 1 }}>
        {activeTab === 'vault' && (
          <VaultTab keys={keys} setKeys={setKeys} onGenerateKeys={generateKeys} />
        )}
        {activeTab === 'simulator' && (
          <SimulatorTab />
        )}
        {activeTab === 'inspector' && (
          <KeyInspectorTab keys={keys} />
        )}
        {activeTab === 'audit' && (
          <AuditReportTab />
        )}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-light)', padding: '20px 32px', background: 'rgba(7, 10, 18, 0.9)', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>© 2026 Aegis-PQC Security Labs | Built for HackHive 2.0</span>
          <span>NIST FIPS 203 (ML-KEM-1024) Lattice Encryption Core</span>
        </div>
      </footer>

    </div>
  );
}
