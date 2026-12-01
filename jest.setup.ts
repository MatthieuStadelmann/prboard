// Runs before every test file.

// expo-crypto needs the phone. Any unique id does for tests: the repositories only
// need ids that don't collide.
let mockNextId = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `id-${++mockNextId}` }));
