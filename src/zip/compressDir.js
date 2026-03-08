import { createReadStream, createWriteStream } from 'node:fs';
import { readdir, stat, mkdir } from 'node:fs/promises';
import { createBrotliCompress } from 'node:zlib';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const workspacePath = path.join(process.cwd(), 'workspace');
const toCompressPath = path.join(workspacePath, 'toCompress');
const compressedPath = path.join(workspacePath, 'compressed');
const archivePath = path.join(compressedPath, 'archive.br');

async function collectFiles(dir, base = '') {
  const items = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const item of items) {
    const relativePath = base ? path.posix.join(base, item.name) : item.name;
    const fullPath = path.join(dir, item.name);
    if (item.isDirectory()) {
      files.push({ path: relativePath, type: 'dir' });
      files.push(...(await collectFiles(fullPath, relativePath)));
    } else {
      const s = await stat(fullPath);
      files.push({ path: relativePath, type: 'file', fullPath, size: s.size });
    }
  }
  return files;
}

const compressDir = async () => {
  try {
    await stat(toCompressPath);
  } catch {
    throw new Error('FS operation failed');
  }
  await mkdir(compressedPath, { recursive: true });
  const entries = await collectFiles(toCompressPath);
  const fileEntries = entries.filter((e) => e.type === 'file');
  const dirEntries = entries
    .filter((e) => e.type === 'dir')
    .sort((a, b) => a.path.split('/').length - b.path.split('/').length);
  const archiveStream = new Readable({
    async read() {
      for (const entry of dirEntries) {
        this.push('D\n' + entry.path + '\n');
      }
      for (const entry of fileEntries) {
        this.push('F\n' + entry.path + '\n' + entry.size + '\n');
        const stream = createReadStream(entry.fullPath);
        for await (const chunk of stream) {
          this.push(chunk);
        }
      }
      this.push(null);
    },
  });
  const brotli = createBrotliCompress();
  const out = createWriteStream(archivePath);
  await pipeline(archiveStream, brotli, out);
};

await compressDir();
