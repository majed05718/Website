/**
 * Levenshtein Distance Algorithm
 * FIX-012: Fuzzy matching for Excel column names during property import
 * SRS 1.3.1.4 requirement
 */

/**
 * Calculate Levenshtein distance between two strings
 * @param str1 First string
 * @param str2 Second string
 * @returns Edit distance (number of changes required)
 */
export function levenshteinDistance(str1: string, str2: string): number {
    const s1 = str1.toLowerCase();
    const s2 = str2.toLowerCase();

    const len1 = s1.length;
    const len2 = s2.length;

    // Create distance matrix
    const matrix: number[][] = [];;

    // Initialize first column and first row
    for (let i = 0; i <= len1; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= len2; j++) {
        matrix[0][j] = j;
    }

    // Fill matrix using dynamic programming
    for (let i = 1; i <= len1; i++) {
        for (let j = 1; j <= len2; j++) {
            const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,     // Deletion
                matrix[i][j - 1] + 1,     // Insertion
                matrix[i - 1][j - 1] + cost // Substitution
            );
        }
    }

    return matrix[len1][len2];
}

/**
 * Calculate similarity ratio (0-1) based on Levenshtein distance
 * @param str1 First string
 * @param str2 Second string
 * @returns Similarity ratio where 1 = identical, 0 = completely different
 */
export function similarityRatio(str1: string, str2: string): number {
    if (str1 === str2) return 1;
    if (!str1 || !str2) return 0;

    const distance = levenshteinDistance(str1, str2);
    const maxLength = Math.max(str1.length, str2.length);

    return 1 - (distance / maxLength);
}

/**
 * Find best matching column from available columns
 * @param targetColumn Expected column name
 * @param availableColumns List of actual column names from Excel
 * @param threshold Minimum similarity threshold (default 0.6)
 * @returns Best matching column name or null if no match above threshold
 */
export function findBestMatch(
    targetColumn: string,
    availableColumns: string[],
    threshold: number = 0.6
): { column: string; similarity: number } | null {
    let bestMatch: { column: string; similarity: number } | null = null;

    for (const column of availableColumns) {
        const similarity = similarityRatio(targetColumn, column);

        if (similarity >= threshold) {
            if (!bestMatch || similarity > bestMatch.similarity) {
                bestMatch = { column, similarity };
            }
        }
    }

    return bestMatch;
}

/**
 * Auto-map Excel columns to system fields using fuzzy matching
 * @param excelColumns Actual column names from uploaded Excel file
 * @param systemFields Expected system field names
 * @param threshold Similarity threshold (default 0.6)
 * @returns Mapping of system fields to Excel columns
 */
export function autoMapColumns(
    excelColumns: string[],
    systemFields: string[],
    threshold: number = 0.6
): Record<string, string | null> {
    const mapping: Record<string, string | null> = {};

    for (const systemField of systemFields) {
        const match = findBestMatch(systemField, excelColumns, threshold);
        mapping[systemField] = match ? match.column : null;
    }

    return mapping;
}
