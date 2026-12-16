import { TestCase } from '../../../src/testCase.ts';
const test: TestCase = {
    name: 'Aggregated query without orderBy, matched order-insensitively',
    endpoint: '/sample/aggregated',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: {
        fields: ['country', 'pangoLineage'],
    },
    expectedStatusCode: 200,
    expectedResponse: {
        type: 'RelativeFileResult',
        relativeFilePath: 'aggregatedUnordered.result.json',
    },
    matchMode: 'unordered',
};
export default test;
