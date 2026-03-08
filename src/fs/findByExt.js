import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const workspacePath = path.join(process.cwd(), 'workspace');

function parseArgs() {
  const args = process.argv.slice(2);
  let ext = '.txt';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--ext' && args[i + 1]) {
      ext = args[i + 1].startsWith('.') ? args[i + 1] : `.${args[i + 1]}`;
      break;
    }
  }
  return ext;
}

const findByExt = async () => {
  try {
    await stat(workspacePath);
  } catch {
    throw new Error('FS operation failed');
  }
  const ext = parseArgs();
  const foundFiles = [];
  const scan = async (dir, base = '') => {
    const items = await readdir(dir, { withFileTypes: true });
    for (const item of items) {
      const relPath = base ? path.posix.join(base, item.name) : item.name;
      const fullPath = path.join(dir, item.name);
      if (item.isDirectory()) {
        await scan(fullPath, relPath);
      } else if (path.extname(item.name) === ext) {
        foundFiles.push(relPath);
      }
    }
  };
  await scan(workspacePath);
  foundFiles.sort();
  foundFiles.forEach((p) => console.log(p));
};

await findByExt();
