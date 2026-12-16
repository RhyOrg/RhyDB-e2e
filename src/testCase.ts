import { MatchMode } from './matcher.ts';

/**
 * - `json`: a JSON array, compared to the `data` field of the LAPIS response
 * - `ndjson`: one JSON object per line, compared to the `data` field of the LAPIS response
 * - `fasta`: FASTA text, compared to the raw response body record by record
 */
export type ResultFileFormat = 'ndjson' | 'json' | 'fasta';
export type RelativeFileResult = {
    type: 'RelativeFileResult';
    relativeFilePath: string;
    /** Defaults to `json`. */
    fileFormat?: ResultFileFormat;
    decompressFile?: boolean;
};
export type AbsoluteFileResult = {
    type: 'AbsoluteFileResult';
    absoluteFilePath: string;
    fileFormat: ResultFileFormat;
    decompressFile?: boolean;
};
export type SQLResult = {
    type: 'SQLResult';
    compress?: boolean;
    sql: string;
};
export type ResultObject = RelativeFileResult | AbsoluteFileResult | SQLResult;

export type TestCase = {
    name: string;
    endpoint: string;
    method: string;
    headers: Record<string, string>;
    body: Object;
    expectedStatusCode: number;
    expectedResponse: ResultObject;
    /** Defaults to `exact`. Use `unordered` when the response order is not specified by the query. */
    matchMode?: MatchMode;
};

export type ValidTestCase = {
    testCaseFileName: string;
    testCase: TestCase;
};
