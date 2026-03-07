import { describe, it, expect } from '@jest/globals';
import { levenshteinDistance, similarityRatio, findBestMatch, autoMapColumns } from '../levenshtein.util';

describe('Levenshtein Utility', () => {
    describe('levenshteinDistance', () => {
        it('should return 0 for identical strings', () => {
            expect(levenshteinDistance('kitten', 'kitten')).toBe(0);
        });

        it('should calculate correct distance for single substitution', () => {
            expect(levenshteinDistance('kitten', 'sitten')).toBe(1);
        });

        it('should calculate correct distance for complex changes', () => {
            expect(levenshteinDistance('kitten', 'sitting')).toBe(3);
        });

        it('should be case-insensitive', () => {
            expect(levenshteinDistance('Hello', 'hello')).toBe(0);
        });

        it('should handle empty strings', () => {
            expect(levenshteinDistance('', 'hello')).toBe(5);
            expect(levenshteinDistance('hello', '')).toBe(5);
        });
    });

    describe('similarityRatio', () => {
        it('should return 1 for identical strings', () => {
            expect(similarityRatio('test', 'test')).toBe(1);
        });

        it('should return 0 for empty strings', () => {
            expect(similarityRatio('', 'test')).toBe(0);
        });

        it('should calculate ratio correctly', () => {
            const ratio = similarityRatio('Property Name', 'Property_Name');
            expect(ratio).toBeGreaterThan(0.8);
        });
    });

    describe('findBestMatch', () => {
        it('should find exact match', () => {
            const result = findBestMatch('name', ['id', 'name', 'price']);
            expect(result).toEqual({ column: 'name', similarity: 1 });
        });

        it('should find fuzzy match', () => {
            const result = findBestMatch('property_name', ['id', 'PropertyName', 'price']);
            expect(result?.column).toBe('PropertyName');
            expect(result?.similarity).toBeGreaterThan(0.6);
        });

        it('should return null if no match above threshold', () => {
            const result = findBestMatch('name', ['id', 'xyz', 'abc'], 0.8);
            expect(result).toBeNull();
        });
    });

    describe('autoMapColumns', () => {
        it('should auto-map columns with fuzzy matching', () => {
            const excelColumns = ['ID', 'Property Name', 'Price/Month', 'City'];
            const systemFields = ['id', 'property_name', 'price', 'city'];

            const mapping = autoMapColumns(excelColumns, systemFields, 0.5);

            expect(mapping['id']).toBe('ID');
            expect(mapping['property_name']).toBe('Property Name');
            expect(mapping['city']).toBe('City');
        });

        it('should handle Arabic column names', () => {
            const excelColumns = ['رقم', 'اسم العقار', 'السعر'];
            const systemFields = ['id', 'name', 'price'];

            const mapping = autoMapColumns(excelColumns, systemFields, 0.4);

            // Should not match due to different language
            expect(mapping['id']).toBeNull();
        });
    });
});
