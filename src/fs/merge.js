import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';

const workspacePath = path.join(process.cwd(), 'workspace');
const partsPath = path.join(workspacePath, 'parts');
const outputPath = path.join(workspacePath, 'merged.txt');

function parseArgs() {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--files' && args[i + 1]) {
      return args[i + 1].split(',').map((f) => f.trim());
    }
  }
  return null;
}

const merge = async () => {
  try {
    await stat(partsPath);
  } catch {
    throw new Error('FS operation failed');
  }
  const fileListArg = parseArgs();
  let files;
  if (fileListArg) {
    files = fileListArg;
    for (const f of files) {
      try {
        await stat(path.join(partsPath, f));
      } catch {
        throw new Error('FS operation failed');
      }
    }
  } else {
    const items = await readdir(partsPath);
    files = items.filter((f) => path.extname(f) === '.txt').sort();
    if (files.length === 0) throw new Error('FS operation failed');
  }
  const contents = await Promise.all(
    files.map((f) => readFile(path.join(partsPath, f), 'utf-8'))
  );
  const merged = contents.join('');
  await writeFile(outputPath, merged);
};

await merge();
