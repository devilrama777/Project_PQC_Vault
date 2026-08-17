"""
Aegis-PQC REST API Server
Flask backend serving Post-Quantum Cryptography & Quantum Threat Simulation
Author: Aegis Security Labs (HackHive 2.0)
"""

import os
import json
import base64
from flask import Flask, request, jsonify
from flask_cors import CORS
from pqc_engine import Kyber1024Engine, AegisPQCEncryptor
from quantum_simulator import QuantumThreatSimulator

app = Flask(__name__)
CORS(app)


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "ONLINE",
        "service": "Aegis-PQC Cryptographic Vault Core",
        "version": "1.0.0-PQC",
        "pqc_standard": "NIST ML-KEM-1024 (Kyber)",
        "symmetric_standard": "AES-256-GCM"
    })


@app.route("/api/pqc/keygen", methods=["POST"])
def generate_keypair():
    """Generate a NIST ML-KEM-1024 Keypair"""
    try:
        pk, sk = Kyber1024Engine.keypair()
        return jsonify({
            "success": True,
            "public_key_meta": pk,
            "secret_key_meta": sk
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/pqc/encrypt", methods=["POST"])
def encrypt_data():
    """Encrypt payload or text using ML-KEM-1024 + AES-256-GCM"""
    try:
        data_json = request.get_json(force=True)
        filename = data_json.get("filename", "document.txt")
        text_content = data_json.get("content", "")
        pub_key_meta = data_json.get("public_key_meta")

        if not pub_key_meta:
            return jsonify({"success": False, "error": "Missing public_key_meta parameter"}), 400

        payload_bytes = text_content.encode("utf-8") if isinstance(text_content, str) else base64.b64decode(text_content)
        vault_package = AegisPQCEncryptor.encrypt_payload(payload_bytes, pub_key_meta, filename)

        return jsonify({
            "success": True,
            "vault_package": vault_package
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/pqc/decrypt", methods=["POST"])
def decrypt_data():
    """Decrypt Aegis vault package using ML-KEM-1024 secret key"""
    try:
        data_json = request.get_json(force=True)
        vault_package = data_json.get("vault_package")
        secret_key_meta = data_json.get("secret_key_meta")

        if not vault_package or not secret_key_meta:
            return jsonify({"success": False, "error": "Missing vault_package or secret_key_meta"}), 400

        plaintext, filename = AegisPQCEncryptor.decrypt_payload(vault_package, secret_key_meta)

        try:
            decoded_text = plaintext.decode("utf-8")
            is_text = True
        except UnicodeDecodeError:
            decoded_text = base64.b64encode(plaintext).decode()
            is_text = False

        return jsonify({
            "success": True,
            "filename": filename,
            "content": decoded_text,
            "is_text": is_text,
            "filesize_bytes": len(plaintext)
        })
    except Exception as e:
        return jsonify({"success": False, "error": f"Decryption Failed: {str(e)}"}), 400


@app.route("/api/quantum/specs", methods=["GET"])
def quantum_specs():
    """Return Quantum Vulnerability comparison stats"""
    return jsonify(QuantumThreatSimulator.get_algorithm_comparison())


@app.route("/api/quantum/simulate", methods=["POST"])
def quantum_simulate():
    """Run interactive Harvest-Now-Decrypt-Later Quantum Attack Simulation"""
    data_json = request.get_json(silent=True) or {}
    target_alg = data_json.get("target_algorithm", "RSA-2048")
    result = QuantumThreatSimulator.simulate_harvest_attack(target_alg)
    return jsonify({"success": True, "result": result})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"[+] Starting Aegis-PQC REST API Server on port {port}...")
    app.run(host="127.0.0.1", port=port, debug=True)
