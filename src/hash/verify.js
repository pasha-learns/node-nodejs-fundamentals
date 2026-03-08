import { createReadStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';

const workspacePath = path.join(process.cwd(), 'workspace');
const checksumsPath = path.join(workspacePath, 'checksums.json');

async function hashFile(filePath) {
  const hash = createHash('sha256');
  const stream = createReadStream(filePath);
  await pipeline(stream, hash);
  return hash.digest('hex');
}

const verify = async () => {
  let expectedHashes;
  try {
    expectedHashes = JSON.parse(await readFile(checksumsPath, 'utf-8'));
  } catch {
    throw new Error('FS operation failed');
  }
  for (const [filename, expected] of Object.entries(expectedHashes)) {
    const filePath = path.join(workspacePath, filename);
    const actual = await hashFile(filePath);
    const status = actual === expected ? 'OK' : 'FAIL';
    console.log(`${filename} — ${status}`);
  }
};

await verify();
