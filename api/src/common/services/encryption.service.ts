import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

/**
 * Centralized Encryption Service
 * Replaces hardcoded keys in customers.service.ts, whatsapp.controller.ts, onboarding.service.ts
 * FIX-004: Proper key management per ISO 27001 A.10.1.2
 */
@Injectable()
export class EncryptionService implements OnModuleInit {
    private readonly algorithm = 'aes-256-cbc';
    private readonly key: Buffer;
    private readonly ivLength = 16;

    constructor(private readonly configService: ConfigService) {
        const keyHex = this.configService.get<string>('ENCRYPTION_KEY');

        // CRITICAL: Fail fast if key is missing or invalid
        if (!keyHex) {
            throw new Error(
                'ENCRYPTION_KEY environment variable is required. ' +
                'Generate with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
            );
        }

        // Validate key length (must be 32 bytes = 64 hex characters)
        if (keyHex.length !== 64) {
            throw new Error(
                `ENCRYPTION_KEY must be 64 hex characters (32 bytes). Current length: ${keyHex.length}. ` +
                'Generate with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
            );
        }

        // Validate key is valid hex
        if (!/^[0-9a-fA-F]{64}$/.test(keyHex)) {
            throw new Error('ENCRYPTION_KEY must contain only hexadecimal characters (0-9, a-f, A-F)');
        }

        this.key = Buffer.from(keyHex, 'hex');
    }

    /**
     * Lifecycle hook to verify key on application startup
     */
    onModuleInit() {
        console.log('✅ EncryptionService initialized with valid 256-bit key');
    }

    /**
     * Encrypt plaintext using AES-256-CBC
     * @param text Plaintext to encrypt
     * @returns Encrypted string in format: iv:ciphertext (both base64)
     */
    encrypt(text: string): string {
        if (!text) return text;

        const iv = crypto.randomBytes(this.ivLength);
        const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);

        let encrypted = cipher.update(text, 'utf8');
        encrypted = Buffer.concat([encrypted, cipher.final()]);

        return iv.toString('hex') + ':' + encrypted.toString('hex');
    }

    /**
     * Decrypt ciphertext encrypted by this service
     * @param text Encrypted string in format: iv:ciphertext
     * @returns Decrypted plaintext
     */
    decrypt(text: string): string {
        if (!text || !text.includes(':')) return text;

        try {
            const textParts = text.split(':');
            const iv = Buffer.from(textParts.shift(), 'hex');
            const encryptedText = Buffer.from(textParts.join(':'), 'hex');

            const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);

            let decrypted = decipher.update(encryptedText);
            decrypted = Buffer.concat([decrypted, decipher.final()]);

            return decrypted.toString('utf8');
        } catch (error) {
            // Log error but return original (backward compatibility)
            console.error('Decryption failed:', error.message);
            return text;
        }
    }

    /**
     * Generate a new encryption key (for key rotation)
     * @returns 64-character hex string
     */
    static generateKey(): string {
        return crypto.randomBytes(32).toString('hex');
    }
}
