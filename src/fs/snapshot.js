import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';

const workspacePath = path.join(process.cwd(), 'workspace');

const snapshot = async () => {
  const rootPath = path.resolve(workspacePath);
  try {
    await stat(rootPath);
  } catch {
    throw new Error('FS operation failed');
  }
  const entries = [];
  const scan = async (dir, base = '') => {
    const items = await readdir(dir, { withFileTypes: true });
    for (const item of items) {
      const relativePath = base ? path.posix.join(base, item.name) : item.name;
      const fullPath = path.join(dir, item.name);
      if (item.isDirectory()) {
        entries.push({ path: relativePath, type: 'directory' });
        await scan(fullPath, relativePath);
      } else {
        const stats = await stat(fullPath);
        const content = (await readFile(fullPath)).toString('base64');
        entries.push({
          path: relativePath,
          type: 'file',
          size: stats.size,
          content,
        });
      }
    }
  };
  await scan(rootPath);
  const snapshotPath = path.join(path.dirname(rootPath), 'snapshot.json');
  await writeFile(snapshotPath, JSON.stringify({ rootPath, entries }, null, 2));
};

await snapshot();
