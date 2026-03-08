import { createReadStream } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { createBrotliDecompress } from 'node:zlib';
import path from 'node:path';

const workspacePath = path.join(process.cwd(), 'workspace');
const compressedPath = path.join(workspacePath, 'compressed');
const archivePath = path.join(compressedPath, 'archive.br');
const decompressedPath = path.join(workspacePath, 'decompressed');

const decompressDir = async () => {
  try {
    await stat(compressedPath);
    await stat(archivePath);
  } catch {
    throw new Error('FS operation failed');
  }
  await mkdir(decompressedPath, { recursive: true });
  const readStream = createReadStream(archivePath);
  const brotli = createBrotliDecompress();
  const chunks = [];
  readStream.pipe(brotli);
  for await (const chunk of brotli) {
    chunks.push(chunk);
  }
  const data = Buffer.concat(chunks);
  let offset = 0;
  const readNextLine = () => {
    const idx = data.indexOf('\n', offset);
    if (idx < 0) return null;
    const line = data.subarray(offset, idx).toString();
    offset = idx + 1;
    return line;
  };
  while (offset < data.length) {
    const type = readNextLine();
    if (!type) break;
    const entryPath = readNextLine();
    if (!entryPath) break;
    if (type === 'D') {
      const fullPath = path.join(decompressedPath, entryPath);
      await mkdir(fullPath, { recursive: true });
    } else if (type === 'F') {
      const sizeStr = readNextLine();
      if (!sizeStr) break;
      const size = parseInt(sizeStr, 10);
      const content = data.subarray(offset, offset + size);
      offset += size;
      const fullPath = path.join(decompressedPath, entryPath);
      const dir = path.dirname(fullPath);
      await mkdir(dir, { recursive: true });
      await writeFile(fullPath, content);
    }
  }
};

await decompressDir();
