import { describe, expect, it } from 'vitest';
import { canonicalJson, expectToMatch, parseFasta } from './matcher.ts';

describe('expectToMatch', () => {
    const rows = [
        { a: 1, b: 'x' },
        { a: 2, b: 'y' },
        { a: 2, b: 'y' },
    ];
    const reordered = [rows[1], rows[0], rows[2]];

    it('exact mode accepts identical responses', () => {
        expectToMatch(rows, structuredClone(rows), 'exact');
    });

    it('exact mode rejects reordered responses', () => {
        expect(() => expectToMatch(reordered, rows, 'exact')).toThrow();
    });

    it('defaults to exact mode', () => {
        expect(() => expectToMatch(reordered, rows)).toThrow();
    });

    it('unordered mode accepts reordered responses', () => {
        expectToMatch(reordered, rows, 'unordered');
    });

    it('unordered mode ignores object key order', () => {
        expectToMatch([{ b: 'y', a: 2 }, { a: 1, b: 'x' }, rows[2]], rows, 'unordered');
    });

    it('unordered mode respects how often a row occurs', () => {
        expect(() => expectToMatch([rows[0], rows[0], rows[1]], rows, 'unordered')).toThrow();
    });

    it('unordered mode rejects differing rows', () => {
        expect(() => expectToMatch([rows[0], rows[1], { a: 3, b: 'z' }], rows, 'unordered')).toThrow();
    });

    it('unordered mode keeps the order of nested arrays', () => {
        expect(() => expectToMatch([{ list: [2, 1] }], [{ list: [1, 2] }], 'unordered')).toThrow();
    });

    it('unordered mode requires arrays', () => {
        expect(() => expectToMatch({ a: 1 }, { a: 1 }, 'unordered')).toThrow(/requires both responses to be arrays/);
    });
});

describe('parseFasta', () => {
    it('parses records and joins wrapped sequence lines', () => {
        const fasta = '>seq1\nACGT\nAC\n>seq2|segment\r\nTTTT\n\n';
        expect(parseFasta(fasta)).to.deep.equal([
            { header: 'seq1', sequence: 'ACGTAC' },
            { header: 'seq2|segment', sequence: 'TTTT' },
        ]);
    });

    it('parses records with empty sequences', () => {
        expect(parseFasta('>seq1\n>seq2\nA\n')).to.deep.equal([
            { header: 'seq1', sequence: '' },
            { header: 'seq2', sequence: 'A' },
        ]);
    });

    it('parses empty input', () => {
        expect(parseFasta('')).to.deep.equal([]);
    });

    it('rejects sequence lines before the first header', () => {
        expect(() => parseFasta('ACGT\n>seq1\nA')).toThrow(/before the first header/);
    });

    it('unordered matching keeps headers and sequences together', () => {
        const expected = parseFasta('>seq1\nAAAA\n>seq2\nCCCC\n');
        expectToMatch(parseFasta('>seq2\nCCCC\n>seq1\nAAAA\n'), expected, 'unordered');
        expect(() => expectToMatch(parseFasta('>seq1\nCCCC\n>seq2\nAAAA\n'), expected, 'unordered')).toThrow();
    });

    it('exact matching respects record order', () => {
        const expected = parseFasta('>seq1\nAAAA\n>seq2\nCCCC\n');
        expect(() => expectToMatch(parseFasta('>seq2\nCCCC\n>seq1\nAAAA\n'), expected, 'exact')).toThrow();
    });
});

describe('canonicalJson', () => {
    it('sorts object keys recursively', () => {
        expect(canonicalJson({ b: 1, a: { d: 2, c: [{ f: 1, e: 2 }] } })).to.equal(
            '{"a":{"c":[{"e":2,"f":1}],"d":2},"b":1}',
        );
    });
});
