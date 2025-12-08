import { describe, it, expect } from '@jest/globals';
import { validate } from 'class-validator';
import { CreateUserDto } from '../dto/create-user.dto';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';

describe('Password Complexity Validation', () => {
    describe('CreateUserDto', () => {
        it('should reject password without uppercase', async () => {
            const dto = new CreateUserDto();
            dto.name = 'Test User';
            dto.email = 'test@example.com';
            dto.phone = '0501234567';
            dto.password = 'weakpass123!'; // No uppercase

            const errors = await validate(dto);
            const passwordError = errors.find(e => e.property === 'password');
            expect(passwordError).toBeDefined();
        });

        it('should reject password without lowercase', async () => {
            const dto = new CreateUserDto();
            dto.name = 'Test User';
            dto.email = 'test@example.com';
            dto.phone = '0501234567';
            dto.password = 'WE AKPASS123!'; // No lowercase

            const errors = await validate(dto);
            const passwordError = errors.find(e => e.property === 'password');
            expect(passwordError).toBeDefined();
        });

        it('should reject password without number', async () => {
            const dto = new CreateUserDto();
            dto.name = 'Test User';
            dto.email = 'test@example.com';
            dto.phone = '0501234567';
            dto.password = 'WeakPass!@#$'; // No number

            const errors = await validate(dto);
            const passwordError = errors.find(e => e.property === 'password');
            expect(passwordError).toBeDefined();
        });

        it('should reject password without special character', async () => {
            const dto = new CreateUserDto();
            dto.name = 'Test User';
            dto.email = 'test@example.com';
            dto.phone = '0501234567';
            dto.password = 'WeakPass1234'; // No special char

            const errors = await validate(dto);
            const passwordError = errors.find(e => e.property === 'password');
            expect(passwordError).toBeDefined();
        });

        it('should reject password shorter than 12 characters', async () => {
            const dto = new CreateUserDto();
            dto.name = 'Test User';
            dto.email = 'test@example.com';
            dto.phone = '0501234567';
            dto.password = 'Short1!'; // Only 7 chars

            const errors = await validate(dto);
            const passwordError = errors.find(e => e.property === 'password');
            expect(passwordError).toBeDefined();
        });

        it('should accept valid strong password', async () => {
            const dto = new CreateUserDto();
            dto.name = 'Test User';
            dto.email = 'test@example.com';
            dto.phone = '0501234567';
            dto.password = 'StrongP@ssw0rd123'; // Valid

            const errors = await validate(dto);
            const passwordError = errors.find(e => e.property === 'password');
            expect(passwordError).toBeUndefined();
        });
    });

    describe('ChangePasswordDto', () => {
        it('should reject weak new password', async () => {
            const dto = new ChangePasswordDto();
            dto.currentPassword = 'OldP@ssw0rd123';
            dto.newPassword = 'weak'; // Invalid

            const errors = await validate(dto);
            const passwordError = errors.find(e => e.property === 'newPassword');
            expect(passwordError).toBeDefined();
        });

        it('should accept valid strong password', async () => {
            const dto = new ChangePasswordDto();
            dto.currentPassword = 'OldP@ssw0rd123';
            dto.newPassword = 'NewStr0ng!Pass';

            const errors = await validate(dto);
            const passwordError = errors.find(e => e.property === 'newPassword');
            expect(passwordError).toBeUndefined();
        });
    });

    describe('ResetPasswordDto', () => {
        it('should reject weak new password', async () => {
            const dto = new ResetPasswordDto();
            dto.email = 'test@example.com';
            dto.resetToken = 'valid-token';
            dto.newPassword = 'weak123'; // Invalid

            const errors = await validate(dto);
            const passwordError = errors.find(e => e.property === 'newPassword');
            expect(passwordError).toBeDefined();
        });

        it('should accept valid strong password', async () => {
            const dto = new ResetPasswordDto();
            dto.email = 'test@example.com';
            dto.resetToken = 'valid-token';
            dto.newPassword = 'NewStr0ng!Pass';

            const errors = await validate(dto);
            const passwordError = errors.find(e => e.property === 'newPassword');
            expect(passwordError).toBeUndefined();
        });
    });
});
