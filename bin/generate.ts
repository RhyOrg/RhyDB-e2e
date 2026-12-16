import { DuckDBInstance } from '@duckdb/node-api';
import { getTestSets, TestSet, getAbsoluteFileResultFromSQLResult } from '../src/testSet.ts';

const instance = await DuckDBInstance.create(':memory:');
const connection = await instance.connect();
await connection.run("PRAGMA default_null_order='NULLS FIRST';");

const testsets: TestSet[] = await getTestSets();

for (const testSet of testsets) {
    for (const test of testSet.testCases) {
        const expectedResponse = test.testCase.expectedResponse;
        if (expectedResponse.type !== 'SQLResult') {
            continue;
        }
        const fileName = getAbsoluteFileResultFromSQLResult(expectedResponse, test.testCaseFileName).absoluteFilePath;
        const statement = `COPY ( ${expectedResponse.sql} ) TO '${fileName}' (FORMAT JSON);`;
        console.log(statement);
        await connection.run(statement);
    }
}

connection.closeSync();
instance.closeSync();
