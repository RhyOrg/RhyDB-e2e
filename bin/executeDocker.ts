import { getTestSets, TestSet } from '../src/testSet.ts';
import { dockerComposeDownAllProjects, dockerComposeLogs, dockerComposeUp } from '../src/docker.ts';

const DOCKER_COMMANDS = {
    up: async (testSets: TestSet[]) => {
        await dockerComposeDownAllProjects();
        await Promise.all(testSets.map(dockerComposeUp));
    },
    down: () => dockerComposeDownAllProjects(),
    logs: (testSets: TestSet[]) => Promise.all(testSets.map(dockerComposeLogs)),
};

const args = process.argv.slice(2);
const command = args[0];

if (args.length !== 1 || !(command in DOCKER_COMMANDS)) {
    throw new Error(
        `This script expects exactly one argument, which must be one of the following: ${Object.keys(DOCKER_COMMANDS)}`,
    );
}

const testSets: TestSet[] = await getTestSets();

await DOCKER_COMMANDS[command as keyof typeof DOCKER_COMMANDS](testSets);
