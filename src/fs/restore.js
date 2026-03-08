import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

const workspacePath = path.join(process.cwd(), 'workspace');
const snapshotPath = path.join(path.dirname(workspacePath), 'snapshot.json');
const restorePath = path.join(process.cwd(), 'workspace_restored');

const restore = async () => {
  let snapshot;
  try {
    snapshot = JSON.parse(await readFile(snapshotPath, 'utf-8'));
  } catch {
    throw new Error('FS operation failed');
  }
  try {
    await stat(restorePath);
    throw new Error('FS operation failed');
  } catch (err) {
    if (err.message === 'FS operation failed') throw err;
  }
  const dirs = snapshot.entries.filter((entry) => entry.type === 'directory');
  const files = snapshot.entries.filter((entry) => entry.type === 'file');
  for (const entry of dirs) {
    await mkdir(path.join(restorePath, entry.path), { recursive: true });
  }
  for (const entry of files) {
    const filePath = path.join(restorePath, entry.path);
    await mkdir(path.dirname(filePath), { recursive: true });
    const content = Buffer.from(entry.content, 'base64');
    await writeFile(filePath, content);
  }
};

await restore();
