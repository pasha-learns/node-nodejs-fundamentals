import { createReadStream, createWriteStream } from 'node:fs';
import { Transform } from 'node:stream';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

const workspacePath = path.join(process.cwd(), 'workspace');
const sourcePath = path.join(workspacePath, 'source.txt');

function parseArgs() {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--lines' && args[i + 1]) {
      return parseInt(args[i + 1], 10) || 10;
    }
  }
  return 10;
}

const split = async () => {
  const linesPerChunk = parseArgs();
  let chunkNum = 1;
  let lineBuffer = [];
  let buffer = '';
  const createChunkWriter = () => {
    const p = path.join(workspacePath, `chunk_${chunkNum}.txt`);
    chunkNum++;
    return createWriteStream(p);
  };
  let writer = createChunkWriter();
  const transform = new Transform({
    transform(chunk, enc, cb) {
      buffer += chunk.toString();
      const parts = buffer.split('\n');
      buffer = parts.pop() || '';
      lineBuffer.push(...parts);
      while (lineBuffer.length >= linesPerChunk) {
        const chunkLines = lineBuffer.splice(0, linesPerChunk);
        writer.write(chunkLines.join('\n') + '\n');
        writer.end();
        writer = createChunkWriter();
      }
      cb();
    },
    flush(cb) {
      if (buffer) lineBuffer.push(buffer);
      if (lineBuffer.length > 0) {
        writer.write(lineBuffer.join('\n') + '\n');
      }
      writer.end();
      writer.once('finish', cb);
    },
  });
  const readStream = createReadStream(sourcePath);
  await pipeline(readStream, transform);
};

await split();
