import React from 'react';
import { Key, Shield, Hash, Cpu, Copy, Check } from 'lucide-react';

export default function KeyInspectorTab({ keys }) {
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!keys) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <Key size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
        <h3 className="font-tech" style={{ color: '#fff' }}>No Active PQC Keypair</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '0.9rem' }}>
          Generate a NIST ML-KEM-1024 Keypair in the Vault tab to inspect vector coefficients and lattice metrics.
        </p>
      </div>
    );
  }

  const pkMeta = keys.public_key_meta;
  const skMeta = keys.secret_key_meta;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Key Inspector Header */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 className="font-tech" style={{ fontSize: '1.1rem', color: 'var(--accent-cyan)' }}>
            NIST ML-KEM-1024 Lattice Vector Inspector
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Inspect raw polynomial coefficients over polynomial ring R_q = Z_3329[X]/(X^256 + 1)
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <span className="cyber-badge badge-cyan">{pkMeta.algorithm}</span>
          <span className="cyber-badge badge-emerald">{pkMeta.security_category}</span>
        </div>
      </div>

      {/* Grid Inspector */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        {/* Public Key Card */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 className="font-tech" style={{ fontSize: '0.95rem', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} /> Public Key (t = A·s + e)
            </h4>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Size: {pkMeta.key_size_bytes} bytes</span>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.5)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-light)', overflowX: 'auto' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Base64 Encoded Lattice Matrix & Seed:</p>
            <textarea 
              readOnly 
              rows={8} 
              value={pkMeta.public_key}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                color: 'var(--accent-cyan)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                resize: 'none',
                outline: 'none'
              }}
            />
          </div>

          <button className="btn-cyber-secondary" onClick={() => copyToClipboard(pkMeta.public_key)} style={{ justifyContent: 'center' }}>
            {copied ? <Check size={16} /> : <Copy size={16} />} Copy Public Key Base64
          </button>
        </div>

        {/* Secret Key Card */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 className="font-tech" style={{ fontSize: '0.95rem', color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Key size={18} /> Secret Key Vector (s)
            </h4>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Size: {skMeta.key_size_bytes} bytes</span>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.5)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-light)', overflowX: 'auto' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Base64 Encoded Secret Noise Vector:</p>
            <textarea 
              readOnly 
              rows={8} 
              value={skMeta.secret_key}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                color: 'var(--accent-purple)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                resize: 'none',
                outline: 'none'
              }}
            />
          </div>

          <button className="btn-cyber-secondary" onClick={() => copyToClipboard(skMeta.secret_key)} style={{ justifyContent: 'center' }}>
            {copied ? <Check size={16} /> : <Copy size={16} />} Copy Secret Key Base64
          </button>
        </div>

      </div>

    </div>
  );
}
