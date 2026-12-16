import { TestCase } from '../../../src/testCase.ts';
const test: TestCase = {
    name: 'Aligned sequences of all segments as FASTA, matched order-insensitively per record',
    endpoint: '/sample/alignedNucleotideSequences',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/x-fasta' },
    body: {
        division: 'Schwyz',
    },
    expectedStatusCode: 200,
    expectedResponse: {
        type: 'RelativeFileResult',
        relativeFilePath: 'alignedSequencesSchwyz.result.fasta',
        fileFormat: 'fasta',
    },
    matchMode: 'unordered',
};
export default test;
