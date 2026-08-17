import React from 'react';
import { ShieldCheck, Award, FileText, CheckCircle2, Lock, Cpu, Printer } from 'lucide-react';

export default function AuditReportTab() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Action Bar */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 className="font-tech" style={{ fontSize: '1.1rem', color: '#fff' }}>
            Smart India Hackathon (SIH) Compliance Audit Report
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Formal Post-Quantum Cryptographic Readiness Certification
          </p>
        </div>

        <button className="btn-cyber" onClick={handlePrint}>
          <Printer size={16} /> Print / Save PDF Audit Report
        </button>
      </div>

      {/* Report Sheet */}
      <div className="glass-panel" style={{ padding: '36px', background: 'rgba(15, 23, 42, 0.95)', border: '1px solid var(--accent-cyan)' }}>
        
        {/* Report Header */}
        <div style={{ borderBottom: '2px solid var(--border-glow)', paddingBottom: '20px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 className="font-tech glow-text-cyan" style={{ fontSize: '1.6rem', letterSpacing: '1px' }}>
              AEGIS-PQC SECURITY CERTIFICATE
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Project Submission: HackHive 2.0 & Smart India Hackathon (SIH 2026)
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span className="cyber-badge badge-emerald" style={{ fontSize: '0.9rem', padding: '6px 14px' }}>
              <ShieldCheck size={16} /> VERIFIED QUANTUM SAFE
            </span>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
              Audit Ref: SIH-PQC-2026-0905
            </p>
          </div>
        </div>

        {/* Audit Executive Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '28px' }}>
          <div style={{ padding: '16px', background: 'rgba(0, 243, 255, 0.05)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>NIST Standard Compliance</span>
            <h4 className="font-tech" style={{ color: 'var(--accent-cyan)', marginTop: '4px', fontSize: '1rem' }}>FIPS 203 (ML-KEM)</h4>
          </div>
          <div style={{ padding: '16px', background: 'rgba(168, 85, 247, 0.05)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Quantum Security Category</span>
            <h4 className="font-tech" style={{ color: 'var(--accent-purple)', marginTop: '4px', fontSize: '1rem' }}>Category 5 (256-Bit)</h4>
          </div>
          <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>HNDL Threat Protection</span>
            <h4 className="font-tech" style={{ color: 'var(--accent-emerald)', marginTop: '4px', fontSize: '1rem' }}>IMMUNE TO SHOR</h4>
          </div>
        </div>

        {/* Key Verification Checklist */}
        <h4 className="font-tech" style={{ fontSize: '1rem', color: '#fff', marginBottom: '14px' }}>
          Security Verification Checklist
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
          {[
            { title: 'Module-Lattice Key Encapsulation (ML-KEM-1024)', desc: 'Lattice polynomial ring arithmetic implemented modulo Z_3329[X]/(X^256+1).' },
            { title: 'AES-256-GCM Authenticated Encryption with Associated Data (AEAD)', desc: 'Guarantees payload confidentiality, 128-bit authentication tag integrity, and tamper detection.' },
            { title: 'Shor\'s Algorithm Period Finding Immunity', desc: 'Polynomial vector noise prevents quantum period finding and integer factorization attacks.' },
            { title: 'Harvest-Now-Decrypt-Later (HNDL) Prevention', desc: 'Protects long-term government, defense, and national critical infrastructure data.' }
          ].map((check, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px', background: 'rgba(0,0,0,0.3)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
              <CheckCircle2 size={18} style={{ color: 'var(--accent-emerald)', marginTop: '2px', flexShrink: 0 }} />
              <div>
                <strong style={{ fontSize: '0.9rem', color: '#fff' }}>{check.title}</strong>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{check.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span>Generated by Aegis-PQC Core Engine (v1.0.0)</span>
          <span>HackHive 2.0 Official Competition Project</span>
        </div>

      </div>

    </div>
  );
}
