import React, { useState } from 'react';
import { Shield, Key, Lock, Unlock, Download, FileText, CheckCircle2, AlertTriangle, Cpu, ArrowRight } from 'lucide-react';

export default function VaultTab({ keys, setKeys, onGenerateKeys }) {
  const [activeSubTab, setActiveSubTab] = useState('encrypt');
  
  // Encrypt state
  const [encryptText, setEncryptText] = useState('');
  const [encryptFilename, setEncryptFilename] = useState('secret_document.txt');
  const [encryptedPackage, setEncryptedPackage] = useState(null);
  const [isEncrypting, setIsEncrypting] = useState(false);

  // Decrypt state
  const [decryptJson, setDecryptJson] = useState('');
  const [decryptedResult, setDecryptedResult] = useState(null);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptError, setDecryptError] = useState(null);

  const handleEncrypt = async () => {
    if (!keys || !keys.public_key_meta) {
      alert("Please generate or select a PQC Keypair first!");
      return;
    }

    if (!encryptText.trim()) {
      alert("Please enter text or select a file to encrypt.");
      return;
    }

    setIsEncrypting(true);
    setEncryptedPackage(null);

    try {
      const response = await fetch('http://127.0.0.1:5000/api/pqc/encrypt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: encryptText,
          filename: encryptFilename,
          public_key_meta: keys.public_key_meta
        })
      });

      const data = await response.json();
      if (data.success) {
        setEncryptedPackage(data.vault_package);
      } else {
        alert("Encryption failed: " + data.error);
      }
    } catch (err) {
      alert("Server connection failed: " + err.message);
    } finally {
      setIsEncrypting(false);
    }
  };

  const handleDecrypt = async () => {
    if (!keys || !keys.secret_key_meta) {
      alert("Please generate or select a PQC Keypair containing secret_key!");
      return;
    }

    if (!decryptJson.trim()) {
      alert("Please paste an Aegis .pqc Vault JSON package.");
      return;
    }

    setIsDecrypting(true);
    setDecryptedResult(null);
    setDecryptError(null);

    try {
      let parsedPkg;
      try {
        parsedPkg = JSON.parse(decryptJson);
      } catch (e) {
        throw new Error("Invalid JSON format. Please paste valid .pqc JSON package.");
      }

      const response = await fetch('http://127.0.0.1:5000/api/pqc/decrypt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vault_package: parsedPkg,
          secret_key_meta: keys.secret_key_meta
        })
      });

      const data = await response.json();
      if (data.success) {
        setDecryptedResult(data);
      } else {
        setDecryptError(data.error);
      }
    } catch (err) {
      setDecryptError(err.message);
    } finally {
      setIsDecrypting(false);
    }
  };

  const downloadFile = (content, filename, contentType = 'application/json') => {
    const blob = new Blob([typeof content === 'string' ? content : JSON.stringify(content, null, 2)], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Key Pair Status Header */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: 'rgba(0, 243, 255, 0.1)', borderRadius: '12px', border: '1px solid rgba(0, 243, 255, 0.2)' }}>
            <Key size={24} className="glow-text-cyan" />
          </div>
          <div>
            <h3 className="font-tech" style={{ fontSize: '1.05rem', color: '#fff' }}>
              NIST ML-KEM-1024 Active Keypair
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {keys ? `Algorithm: ${keys.public_key_meta.algorithm} (${keys.public_key_meta.security_category})` : "No key pair loaded"}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {keys && (
            <span className="cyber-badge badge-emerald">
              <CheckCircle2 size={13} /> KEYPAIR ACTIVE
            </span>
          )}
          <button className="btn-cyber" onClick={onGenerateKeys}>
            <Cpu size={16} /> Generate New Keypair
          </button>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button 
          className={`btn-cyber-secondary ${activeSubTab === 'encrypt' ? 'btn-cyber' : ''}`} 
          onClick={() => setActiveSubTab('encrypt')}
          style={{ flex: 1, justifyContent: 'center', padding: '14px' }}
        >
          <Lock size={18} /> Encrypt Payload (PQC ML-KEM + AES-256)
        </button>
        <button 
          className={`btn-cyber-secondary ${activeSubTab === 'decrypt' ? 'btn-cyber' : ''}`} 
          onClick={() => setActiveSubTab('decrypt')}
          style={{ flex: 1, justifyContent: 'center', padding: '14px' }}
        >
          <Unlock size={18} /> Decrypt Aegis .pqc Vault File
        </button>
      </div>

      {/* ENCRYPT SUBTAB */}
      {activeSubTab === 'encrypt' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          
          {/* Input Panel */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h4 className="font-tech" style={{ fontSize: '0.95rem', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} /> Plaintext Input Payload
            </h4>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Virtual Filename
              </label>
              <input 
                type="text" 
                value={encryptFilename} 
                onChange={(e) => setEncryptFilename(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid var(--border-glow)',
                  borderRadius: '8px',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Secret Message / Document Data
              </label>
              <textarea 
                rows={8}
                value={encryptText}
                onChange={(e) => setEncryptText(e.target.value)}
                placeholder="Enter confidential intelligence data, credentials, or system logs..."
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid var(--border-glow)',
                  borderRadius: '8px',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  resize: 'vertical'
                }}
              />
            </div>

            <button className="btn-cyber" onClick={handleEncrypt} disabled={isEncrypting} style={{ width: '100%', justifyContent: 'center', marginTop: 'auto' }}>
              {isEncrypting ? "Encapsulating Lattice Keys..." : "Encrypt & Generate Aegis Package"}
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Output Package Panel */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h4 className="font-tech" style={{ fontSize: '0.95rem', color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} /> Encrypted PQC Vault Container
            </h4>

            {encryptedPackage ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '100%' }}>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <span className="cyber-badge badge-cyan">{encryptedPackage.algorithm}</span>
                  <span className="cyber-badge badge-emerald">{encryptedPackage.security_level}</span>
                  <span className="cyber-badge badge-amber">{encryptedPackage.encryption_time_ms} ms</span>
                </div>

                <div style={{ background: 'rgba(0, 0, 0, 0.5)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-light)', flex: 1, overflowY: 'auto' }}>
                  <pre className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                    {JSON.stringify(encryptedPackage, null, 2)}
                  </pre>
                </div>

                <button 
                  className="btn-cyber" 
                  onClick={() => downloadFile(encryptedPackage, `${encryptedPackage.filename}.pqc`)}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Download size={16} /> Download .pqc Vault File
                </button>
              </div>
            ) : (
              <div className="dropzone" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
                <Lock size={40} style={{ color: 'var(--text-muted)' }} />
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Encrypted Aegis .pqc package will appear here after encryption.
                </p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* DECRYPT SUBTAB */}
      {activeSubTab === 'decrypt' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          
          {/* Input Package Panel */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h4 className="font-tech" style={{ fontSize: '0.95rem', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Unlock size={18} /> Aegis .pqc JSON Container Input
            </h4>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Paste JSON Package Content
              </label>
              <textarea 
                rows={11}
                value={decryptJson}
                onChange={(e) => setDecryptJson(e.target.value)}
                placeholder='Paste encrypted {"format": "AEGIS-PQC-VAULT-V1", ...} JSON payload here'
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid var(--border-glow)',
                  borderRadius: '8px',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  resize: 'vertical'
                }}
              />
            </div>

            <button className="btn-cyber" onClick={handleDecrypt} disabled={isDecrypting} style={{ width: '100%', justifyContent: 'center', marginTop: 'auto' }}>
              {isDecrypting ? "Decapsulating Lattice Secret..." : "Decapsulate & Decrypt Payload"}
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Result Panel */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h4 className="font-tech" style={{ fontSize: '0.95rem', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={18} /> Restored Plaintext Result
            </h4>

            {decryptError && (
              <div style={{ padding: '14px', background: 'rgba(244, 63, 94, 0.15)', border: '1px solid var(--accent-rose)', borderRadius: '10px', color: 'var(--accent-rose)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AlertTriangle size={20} />
                <span>{decryptError}</span>
              </div>
            )}

            {decryptedResult ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '100%' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span className="cyber-badge badge-emerald">DECRYPTION SUCCESSFUL</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Filename: {decryptedResult.filename}</span>
                </div>

                <div style={{ background: 'rgba(0, 0, 0, 0.5)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-light)', flex: 1, overflowY: 'auto' }}>
                  {decryptedResult.is_text ? (
                    <pre className="font-mono" style={{ fontSize: '0.9rem', color: '#fff', whiteSpace: 'pre-wrap' }}>
                      {decryptedResult.content}
                    </pre>
                  ) : (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Binary Payload Decrypted ({decryptedResult.filesize_bytes} bytes).
                    </p>
                  )}
                </div>

                {decryptedResult.is_text && (
                  <button 
                    className="btn-cyber-secondary" 
                    onClick={() => downloadFile(decryptedResult.content, decryptedResult.filename, 'text/plain')}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <Download size={16} /> Download Restored File
                  </button>
                )}
              </div>
            ) : !decryptError && (
              <div className="dropzone" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
                <Unlock size={40} style={{ color: 'var(--text-muted)' }} />
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Decrypted plaintext payload will be displayed here.
                </p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
