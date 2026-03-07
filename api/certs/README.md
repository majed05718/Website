# ZATCA Certificates Directory

This directory stores ZATCA Phase 2 cryptographic certificates and private keys.

## Required Files:
- `zatca_cert.pem` - ZATCA-issued X.509 certificate
- `zatca_key.pem` - Private key for XML signing

## Security Notes:
- This directory is gitignored for security
- Store production certificates securely (never commit to git)
- Use sandbox certificates for development/testing

## Obtaining Certificates:
1. Register at ZATCA Sandbox Portal: https://sandbox.zatca.gov.sa
2. Complete organization verification
3. Download certificate bundle
4. Place files in this directory
