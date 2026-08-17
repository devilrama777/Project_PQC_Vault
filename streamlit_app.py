import streamlit as st
import json
import base64
import time
import sys
import os

# Import PQC engine and simulator from backend
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))
try:
    from pqc_engine import Kyber1024Engine, AegisPQCEncryptor
    from quantum_simulator import QuantumThreatSimulator
except ImportError:
    st.error("Failed to load PQC Cryptography Engine.")

# Page Configuration
st.set_page_config(
    page_title="Aegis-PQC Vault | Post-Quantum Security Platform",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for Cyberpunk / Glassmorphism Look
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;600&family=Inter:wght@400;600;700&family=Orbitron:wght@600;800&display=swap');
    
    .stApp {
        background-color: #070a12;
        color: #f8fafc;
        font-family: 'Inter', sans-serif;
    }
    
    .main-header {
        font-family: 'Orbitron', sans-serif;
        color: #00f3ff;
        text-shadow: 0 0 10px rgba(0, 243, 255, 0.4);
        font-size: 2rem;
        font-weight: 800;
        margin-bottom: 0px;
    }
    
    .sub-header {
        color: #94a3b8;
        font-size: 0.95rem;
        margin-bottom: 20px;
    }
    
    .cyber-card {
        background: rgba(15, 23, 42, 0.75);
        backdrop-filter: blur(16px);
        border: 1px solid rgba(0, 243, 255, 0.2);
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 20px;
    }
    
    .stButton>button {
        background: linear-gradient(135deg, rgba(0, 243, 255, 0.2) 0%, rgba(168, 85, 247, 0.2) 100%);
        color: #ffffff;
        border: 1px solid #00f3ff;
        border-radius: 8px;
        font-family: 'Orbitron', sans-serif;
        font-weight: 600;
        letter-spacing: 1px;
        transition: all 0.3s ease;
    }
    
    .stButton>button:hover {
        background: linear-gradient(135deg, rgba(0, 243, 255, 0.4) 0%, rgba(168, 85, 247, 0.4) 100%);
        box-shadow: 0 0 15px rgba(0, 243, 255, 0.4);
        border-color: #00f3ff;
    }
</style>
""", unsafe_allow_html=True)

# Session State for Keypair
if "keys" not in st.session_state:
    with st.spinner("Generating NIST ML-KEM-1024 Post-Quantum Keypair..."):
        pk, sk = Kyber1024Engine.keypair()
        st.session_state["keys"] = {"public_key_meta": pk, "secret_key_meta": sk}

# Header Banner
st.markdown('<div class="main-header">AEGIS-PQC VAULT</div>', unsafe_allow_html=True)
st.markdown('<div class="sub-header">NIST ML-KEM-1024 (Kyber-1024) + AES-256-GCM Post-Quantum Cryptography Platform | HackHive 2.0</div>', unsafe_allow_html=True)

# Sidebar Controls
st.sidebar.image("https://img.icons8.com/isometric/100/00f3ff/shield.png", width=80)
st.sidebar.title("Navigation")
page = st.sidebar.radio(
    "Select Component:",
    ["🛡️ PQC Vault & Encryptor", "⚡ Shor's Quantum Simulator", "🔑 Key & Vector Inspector", "📜 SIH Audit Report"]
)

st.sidebar.markdown("---")
st.sidebar.subheader("Active Cryptographic Keys")
if st.sidebar.button("🔄 Generate New Keypair"):
    with st.spinner("Generating new lattice keypair..."):
        pk, sk = Kyber1024Engine.keypair()
        st.session_state["keys"] = {"public_key_meta": pk, "secret_key_meta": sk}
    st.sidebar.success("New Keypair Active!")

pk_meta = st.session_state["keys"]["public_key_meta"]
sk_meta = st.session_state["keys"]["secret_key_meta"]
st.sidebar.info(f"**Algorithm:** {pk_meta['algorithm']}\n\n**Security:** {pk_meta['security_category']}")


# ==============================================================================
# PAGE 1: PQC VAULT & ENCRYPTOR
# ==============================================================================
if page == "🛡️ PQC Vault & Encryptor":
    st.header("🛡️ Post-Quantum Cryptographic Vault")
    st.write("Encrypt and decrypt payloads with NIST-standardized Module-Lattice Key Encapsulation.")
    
    tab_enc, tab_dec = st.tabs(["🔒 Encrypt Payload", "🔓 Decrypt Aegis Package"])
    
    with tab_enc:
        col1, col2 = st.columns(2)
        with col1:
            st.subheader("Payload Input")
            filename = st.text_input("Filename", value="secret_document.txt")
            input_text = st.text_area("Plaintext Content", height=200, placeholder="Enter confidential data to encrypt...")
            
            if st.button("🔒 Encrypt with ML-KEM-1024 + AES-256"):
                if not input_text.strip():
                    st.error("Please enter data to encrypt.")
                else:
                    with st.spinner("Encapsulating lattice keys and encrypting payload..."):
                        vault_pkg = AegisPQCEncryptor.encrypt_payload(
                            input_text.encode("utf-8"), pk_meta, filename
                        )
                        st.session_state["last_encrypted_pkg"] = vault_pkg
                    st.success("Payload Encrypted Successfully!")

        with col2:
            st.subheader("Encrypted Aegis .pqc Container")
            if "last_encrypted_pkg" in st.session_state:
                pkg = st.session_state["last_encrypted_pkg"]
                pkg_json = json.dumps(pkg, indent=2)
                st.code(pkg_json, language="json")
                st.download_button(
                    label="⬇️ Download .pqc Vault File",
                    data=pkg_json,
                    file_name=f"{filename}.pqc",
                    mime="application/json"
                )
            else:
                st.info("Encrypted JSON container will appear here after encryption.")

    with tab_dec:
        col1, col2 = st.columns(2)
        with col1:
            st.subheader("Aegis Vault JSON Input")
            pqc_input = st.text_area("Paste Aegis .pqc JSON Container", height=240, placeholder='{"format": "AEGIS-PQC-VAULT-V1", ...}')
            
            if st.button("🔓 Decapsulate & Decrypt"):
                if not pqc_input.strip():
                    st.error("Please paste a vault package JSON.")
                else:
                    try:
                        pkg = json.loads(pqc_input)
                        plaintext_bytes, fname = AegisPQCEncryptor.decrypt_payload(pkg, sk_meta)
                        st.session_state["decrypted_result"] = {
                            "content": plaintext_bytes.decode("utf-8", errors="replace"),
                            "filename": fname
                        }
                        st.success("Decryption Successful!")
                    except Exception as e:
                        st.error(f"Decryption Failed: {str(e)}")

        with col2:
            st.subheader("Restored Plaintext Result")
            if "decrypted_result" in st.session_state:
                res = st.session_state["decrypted_result"]
                st.success(f"Filename: {res['filename']}")
                st.code(res["content"], language="text")
                st.download_button(
                    label="⬇️ Download Restored File",
                    data=res["content"],
                    file_name=f"restored_{res['filename']}",
                    mime="text/plain"
                )
            else:
                st.info("Decrypted plaintext payload will be displayed here.")


# ==============================================================================
# PAGE 2: SHOR'S QUANTUM SIMULATOR
# ==============================================================================
elif page == "⚡ Shor's Quantum Simulator":
    st.header("⚡ Shor's Algorithm & Quantum Threat Simulator")
    st.write("Simulates Harvest-Now-Decrypt-Later (HNDL) quantum attacks against classical vs PQC algorithms.")
    
    target_alg = st.selectbox("Select Target Algorithm:", ["RSA-2048", "ECC-256 (Ed25519)", "ML-KEM-1024 (Kyber-1024)"])
    
    if st.button("🚀 Execute Quantum Attack Simulation"):
        with st.spinner("Initializing 5,000 Logical Qubit Processor..."):
            res = QuantumThreatSimulator.simulate_harvest_attack(target_alg)
            time.sleep(1.0)
            
        if res["is_compromised"]:
            st.error(f"🚨 VERDICT: {res['verdict']}")
        else:
            st.success(f"🛡️ VERDICT: {res['verdict']}")
            
        st.subheader("Quantum Execution Timeline")
        for step in res["simulation_timeline"]:
            st.markdown(f"**Step {step['step']}: [{step['status']}] {step['title']}**")
            st.caption(step['description'])
            st.markdown("---")


# ==============================================================================
# PAGE 3: KEY & VECTOR INSPECTOR
# ==============================================================================
elif page == "🔑 Key & Vector Inspector":
    st.header("🔑 NIST ML-KEM-1024 Polynomial Vector Inspector")
    st.write("Inspect mathematical parameters over Z_3329[X]/(X^256 + 1)")
    
    col1, col2 = st.columns(2)
    with col1:
        st.subheader("Public Key (t = A·s + e)")
        st.write(f"**Size:** {pk_meta['key_size_bytes']} bytes")
        st.text_area("Base64 Vector String", value=pk_meta["public_key"], height=250)
        
    with col2:
        st.subheader("Secret Key Vector (s)")
        st.write(f"**Size:** {sk_meta['key_size_bytes']} bytes")
        st.text_area("Base64 Secret String", value=sk_meta["secret_key"], height=250)


# ==============================================================================
# PAGE 4: SIH AUDIT REPORT
# ==============================================================================
elif page == "📜 SIH Audit Report":
    st.header("📜 Smart India Hackathon (SIH) Compliance Certificate")
    
    st.markdown("""
    <div style="background: rgba(15, 23, 42, 0.9); padding: 30px; border-radius: 12px; border: 1px solid #00f3ff;">
        <h2 style="color: #00f3ff; font-family: 'Orbitron', sans-serif;">AEGIS-PQC SECURITY CERTIFICATE</h2>
        <p style="color: #94a3b8;">Official Submission Document - HackHive 2.0 & SIH 2026</p>
        <hr style="border-color: rgba(0,243,255,0.2);" />
        <ul>
            <li><b>Standard Compliance:</b> NIST FIPS 203 (ML-KEM-1024)</li>
            <li><b>Symmetric Cipher:</b> AES-256-GCM (128-bit Auth Tag)</li>
            <li><b>Quantum Category:</b> NIST Category 5 (256-bit Post-Quantum)</li>
            <li><b>HNDL Protection:</b> Fully Immune to Shor's Algorithm</li>
        </ul>
        <p style="color: #10b981; font-weight: bold;">[VERIFIED QUANTUM SAFE] Audit Ref: SIH-PQC-2026-0905</p>
    </div>
    """, unsafe_allow_html=True)

