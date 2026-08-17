import React, { useState, useEffect } from 'react';
import { Cpu, Zap, AlertTriangle, ShieldCheck, Play, Radio, Database, Check, X } from 'lucide-react';

export default function SimulatorTab() {
  const [specs, setSpecs] = useState(null);
  const [selectedAlg, setSelectedAlg] = useState('RSA-2048');
  const [simulationResult, setSimulationResult] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/quantum/specs')
      .then(res => res.json())
      .then(data => setSpecs(data.algorithms))
      .catch(err => console.error("Error fetching quantum specs:", err));
  }, []);

  const runSimulation = async () => {
    setIsRunning(true);
    setCurrentStep(0);
    setSimulationResult(null);

    try {
      const response = await fetch('http://127.0.0.1:5000/api/quantum/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target_algorithm: selectedAlg })
      });
      const data = await response.json();
      const result = data.result;

      // Animate steps timeline sequentially
      for (let i = 1; i <= result.simulation_timeline.length; i++) {
        setCurrentStep(i);
        await new Promise(resolve => setTimeout(resolve, 600));
      }

      setSimulationResult(result);
    } catch (err) {
      alert("Simulation failed: " + err.message);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(244, 63, 94, 0.08) 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '14px', background: 'rgba(244, 63, 94, 0.15)', borderRadius: '14px', border: '1px solid var(--accent-rose)' }}>
            <Zap size={28} className="glow-text-cyan" style={{ color: 'var(--accent-rose)' }} />
          </div>
          <div>
            <h3 className="font-tech" style={{ fontSize: '1.2rem', color: '#fff' }}>
              "Harvest Now, Decrypt Later" Quantum Attack Simulator
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Simulates Shor's Algorithm running on a 5,000 Logical Qubit Processor against RSA-2048 / ECC vs NIST ML-KEM-1024 Lattice Cryptography.
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px' }}>
        
        {/* Controls Sidebar */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h4 className="font-tech" style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)' }}>
            Target Cryptographic Algorithm
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {['RSA-2048', 'ECC-256 (Ed25519)', 'ML-KEM-768 (Kyber-768)', 'ML-KEM-1024 (Kyber-1024)'].map((alg) => (
              <button
                key={alg}
                className={`btn-cyber-secondary ${selectedAlg === alg ? 'btn-cyber' : ''}`}
                onClick={() => setSelectedAlg(alg)}
                style={{ justifyContent: 'space-between', padding: '12px 16px', textTransform: 'none' }}
              >
                <span>{alg}</span>
                {alg.includes('ML-KEM') ? (
                  <span className="cyber-badge badge-emerald">PQC SAFE</span>
                ) : (
                  <span className="cyber-badge badge-rose">RISK</span>
                )}
              </button>
            ))}
          </div>

          <button 
            className="btn-cyber" 
            onClick={runSimulation} 
            disabled={isRunning}
            style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}
          >
            <Play size={16} /> {isRunning ? "Running Shor QPU..." : "Execute Shor's Quantum Attack"}
          </button>

          {/* Quick Stats Panel */}
          {specs && specs[selectedAlg] && (
            <div style={{ marginTop: '10px', padding: '14px', background: 'rgba(0,0,0,0.4)', borderRadius: '10px', border: '1px solid var(--border-light)', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div><strong style={{ color: 'var(--text-secondary)' }}>Security Type:</strong> <br/> {specs[selectedAlg].type}</div>
              <div><strong style={{ color: 'var(--text-secondary)' }}>Logical Qubits Needed:</strong> <br/> {specs[selectedAlg].logical_qubits_required}</div>
              <div><strong style={{ color: 'var(--text-secondary)' }}>Shor's Complexity:</strong> <br/> {specs[selectedAlg].shor_gate_complexity}</div>
            </div>
          )}
        </div>

        {/* Attack Timeline & Visualizer */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 className="font-tech" style={{ fontSize: '0.95rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Radio size={18} className="glow-text-cyan" /> Quantum Execution Timeline ({selectedAlg})
            </h4>

            {simulationResult && (
              <span className={`cyber-badge ${simulationResult.is_compromised ? 'badge-rose' : 'badge-emerald'}`} style={{ fontSize: '0.85rem' }}>
                {simulationResult.is_compromised ? <AlertTriangle size={14}/> : <ShieldCheck size={14}/>}
                {simulationResult.verdict}
              </span>
            )}
          </div>

          {/* Steps Timeline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative', margin: '10px 0' }}>
            {[
              { step: 1, title: 'Step 1: Traffic Capture (Harvest Phase - 2026)', desc: 'Adversary passively captures encrypted session bytes traveling across international fiber backbones.', icon: Database },
              { step: 2, title: 'Step 2: Cold Data Vault Storage', desc: 'Encrypted payload stored in adversary data warehouse until fault-tolerant QPU is online.', icon: Cpu },
              { step: 3, title: 'Step 3: Quantum QPU Initialization', desc: 'Initializing 5,000 Logical Qubit processor with surface-code quantum error correction.', icon: Zap },
              { step: 4, title: 'Step 4: Shor\'s Algorithm / Lattice Reduction', desc: selectedAlg.includes('ML-KEM') ? 'Attempting BKZ lattice reduction over high-dimensional Module-LWE space.' : 'Executing modular exponentiation to extract private key factors.', icon: Radio },
              { step: 5, title: 'Step 5: Attack Outcome & Decryption Audit', desc: selectedAlg.includes('ML-KEM') ? 'Lattice reduction intractable! Plaintext remains 100% SECURE.' : 'Shor\'s algorithm succeeded in 4.2 seconds! Plaintext payload EXPOSED.', icon: selectedAlg.includes('ML-KEM') ? Check : X }
            ].map((item) => {
              const isActive = currentStep >= item.step;
              const Icon = item.icon;
              return (
                <div 
                  key={item.step} 
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '16px',
                    padding: '14px',
                    borderRadius: '10px',
                    background: isActive ? 'rgba(0, 243, 255, 0.06)' : 'rgba(255, 255, 255, 0.02)',
                    border: `1px solid ${isActive ? 'var(--accent-cyan)' : 'var(--border-light)'}`,
                    transition: 'all 0.3s ease',
                    opacity: isActive ? 1 : 0.4
                  }}
                >
                  <div style={{
                    padding: '8px',
                    borderRadius: '50%',
                    background: isActive ? (selectedAlg.includes('ML-KEM') ? 'rgba(16, 185, 129, 0.2)' : 'rgba(0, 243, 255, 0.2)') : 'rgba(255,255,255,0.05)',
                    color: isActive ? (selectedAlg.includes('ML-KEM') ? 'var(--accent-emerald)' : 'var(--accent-cyan)') : 'var(--text-muted)'
                  }}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <h5 style={{ fontSize: '0.9rem', color: isActive ? '#fff' : 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
                      {item.title}
                    </h5>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

    </div>
  );
}
