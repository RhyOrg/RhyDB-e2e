import { TestCase } from '../../../src/testCase.ts';
const test: TestCase = {
    name: 'Aggregated query without orderBy, matched order-insensitively',
    endpoint: '/sample/aggregated',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: {
        fields: ['geoLocCountry', 'hostNameScientific'],
    },
    expectedStatusCode: 200,
    expectedResponse: {
        type: 'SQLResult',
        sql:
            'select geoLocCountry as geoLocCountry, hostNameScientific as hostNameScientific, COUNT(*) as count\n' +
            "from 'testsets/ebolaZaire/data/input_file.ndjson.zst' group by all",
    },
    matchMode: 'unordered',
};
export default test;
