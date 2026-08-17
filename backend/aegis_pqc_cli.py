"""
Aegis-PQC Command Line Interface (CLI Tool)
Author: Aegis Security Labs (HackHive 2.0)
"""

import sys
import os
import json
import argparse
from pqc_engine import Kyber1024Engine, AegisPQCEncryptor
from quantum_simulator import QuantumThreatSimulator

def main():
    parser = argparse.ArgumentParser(
        description="Aegis-PQC: Post-Quantum Cryptography & Key Encapsulation CLI Tool"
    )
    subparsers = parser.add_subparsers(dest="command", help="Sub-commands")

    # Keygen Command
    keygen_parser = subparsers.add_parser("keygen", help="Generate a NIST ML-KEM-1024 PQC Key Pair")
    keygen_parser.add_argument("--out", type=str, default="aegis_pqc_keys.json", help="Output file for public & secret keys")

    # Encrypt Command
    encrypt_parser = subparsers.add_parser("encrypt", help="Encrypt a file using ML-KEM-1024 + AES-256-GCM")
    encrypt_parser.add_argument("--file", type=str, required=True, help="Path to input file to encrypt")
    encrypt_parser.add_argument("--pubkey", type=str, required=True, help="Path to keypair JSON file containing public_key")
    encrypt_parser.add_argument("--out", type=str, default=None, help="Output .pqc vault file path")

    # Decrypt Command
    decrypt_parser = subparsers.add_parser("decrypt", help="Decrypt an Aegis .pqc vault file")
    decrypt_parser.add_argument("--file", type=str, required=True, help="Path to .pqc encrypted file")
    decrypt_parser.add_argument("--privkey", type=str, required=True, help="Path to keypair JSON file containing secret_key")
    decrypt_parser.add_argument("--out", type=str, default=None, help="Output decrypted file path")

    # Attack Simulation Command
    sim_parser = subparsers.add_parser("attack-sim", help="Run Quantum Attack Simulation against an algorithm")
    sim_parser.add_argument("--alg", type=str, default="RSA-2048", choices=["RSA-2048", "ECC-256", "ML-KEM-1024"], help="Target algorithm")

    args = parser.parse_args()

    if args.command == "keygen":
        print("[+] Generating NIST ML-KEM-1024 (Kyber) Post-Quantum Keypair...")
        pk, sk = Kyber1024Engine.keypair()
        keys_data = {
            "public_key_meta": pk,
            "secret_key_meta": sk
        }
        with open(args.out, "w") as f:
            json.dump(keys_data, f, indent=2)
        print(f"[OK] Keys successfully saved to '{args.out}'")
        print(f"     Public Key Size: {pk['key_size_bytes']} bytes")
        print(f"     Secret Key Size: {sk['key_size_bytes']} bytes")

    elif args.command == "encrypt":
        if not os.path.exists(args.file):
            print(f"[!] Error: File '{args.file}' not found.")
            sys.exit(1)
        if not os.path.exists(args.pubkey):
            print(f"[!] Error: Key file '{args.pubkey}' not found.")
            sys.exit(1)

        with open(args.pubkey, "r") as f:
            keys_data = json.load(f)
            pk = keys_data.get("public_key_meta", keys_data)

        with open(args.file, "rb") as f:
            file_bytes = f.read()

        out_path = args.out if args.out else args.file + ".pqc"
        print(f"[+] Encrypting '{args.file}' ({len(file_bytes)} bytes) with ML-KEM-1024 + AES-256-GCM...")
        vault_pkg = AegisPQCEncryptor.encrypt_payload(file_bytes, pk, os.path.basename(args.file))
        
        with open(out_path, "w") as f:
            json.dump(vault_pkg, f, indent=2)

        print(f"[OK] Encrypted vault package written to '{out_path}'")

    elif args.command == "decrypt":
        if not os.path.exists(args.file):
            print(f"[!] Error: Vault file '{args.file}' not found.")
            sys.exit(1)
        if not os.path.exists(args.privkey):
            print(f"[!] Error: Key file '{args.privkey}' not found.")
            sys.exit(1)

        with open(args.privkey, "r") as f:
            keys_data = json.load(f)
            sk = keys_data.get("secret_key_meta", keys_data)

        with open(args.file, "r") as f:
            vault_pkg = json.load(f)

        print(f"[+] Decapsulating ML-KEM-1024 key & decrypting AES payload...")
        plaintext, filename = AegisPQCEncryptor.decrypt_payload(vault_pkg, sk)

        out_path = args.out if args.out else "decrypted_" + filename
        with open(out_path, "wb") as f:
            f.write(plaintext)

        print(f"[OK] Decrypted file restored to '{out_path}' ({len(plaintext)} bytes)")

    elif args.command == "attack-sim":
        print(f"[+] Running Quantum Attack Simulation on {args.alg}...")
        res = QuantumThreatSimulator.simulate_harvest_attack(args.alg)
        print(f"\n--- QUANTUM THREAT AUDIT REPORT ---")
        print(f"Target Algorithm: {res['target_algorithm']}")
        print(f"Security Type:    {res['algorithm_info']['type']}")
        print(f"Verdict:          {res['verdict']}\n")
        print("Simulation Timeline:")
        for step in res['simulation_timeline']:
            print(f"  Step {step['step']}: [{step['status']}] {step['title']} - {step['description']}")

    else:
        parser.print_help()

if __name__ == "__main__":
    main()
