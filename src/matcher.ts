import { expect } from 'vitest';

/**
 * How the actual response is compared to the expected response.
 *
 * - `exact`: the response has to match exactly, including the order of rows (or FASTA records).
 * - `unordered`: the order of the top-level rows (or FASTA records) is ignored.
 *   Every row still has to occur exactly as often as in the expected response.
 *   For FASTA, a record (header line and its sequence lines) is always kept together.
 */
export type MatchMode = 'exact' | 'unordered';

export type FastaRecord = {
    header: string;
    sequence: string;
};

/**
 * Parses FASTA text into its records. Sequence lines are joined, so line wrapping does not matter.
 */
export function parseFasta(text: string): FastaRecord[] {
    const records: FastaRecord[] = [];
    let current: { header: string; sequenceLines: string[] } | undefined;

    for (const rawLine of text.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (line === '') {
            continue;
        }
        if (line.startsWith('>')) {
            if (current !== undefined) {
                records.push({ header: current.header, sequence: current.sequenceLines.join('') });
            }
            current = { header: line.substring(1), sequenceLines: [] };
            continue;
        }
        if (current === undefined) {
            throw new Error(`Invalid FASTA: sequence line before the first header: ${line}`);
        }
        current.sequenceLines.push(line);
    }
    if (current !== undefined) {
        records.push({ header: current.header, sequence: current.sequenceLines.join('') });
    }
    return records;
}

/**
 * Serializes a value to JSON with object keys sorted, so that equal values have equal strings.
 */
export function canonicalJson(value: unknown): string {
    return JSON.stringify(value, (_key, v) => {
        if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
            return Object.fromEntries(
                Object.keys(v)
                    .sort()
                    .map((k) => [k, v[k]]),
            );
        }
        return v;
    });
}

/**
 * Brings the rows of both arrays into the same canonical order,
 * so that a deep comparison ignores the original order but still shows a readable diff.
 */
function sortCanonically(rows: unknown[]): unknown[] {
    return rows
        .map((row) => ({ key: canonicalJson(row), row }))
        .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
        .map(({ row }) => row);
}

export function expectToMatch(actual: unknown, expected: unknown, matchMode: MatchMode = 'exact') {
    switch (matchMode) {
        case 'exact':
            expect(actual).to.deep.equal(expected);
            return;
        case 'unordered':
            if (!Array.isArray(actual) || !Array.isArray(expected)) {
                throw new Error(
                    `Match mode 'unordered' requires both responses to be arrays, ` +
                        `but got ${describeType(actual)} (actual) and ${describeType(expected)} (expected)`,
                );
            }
            expect(sortCanonically(actual)).to.deep.equal(sortCanonically(expected));
            return;
    }
}

function describeType(value: unknown): string {
    if (value === null) {
        return 'null';
    }
    return Array.isArray(value) ? 'array' : typeof value;
}
