import { Transform } from 'node:stream';

function parseArgs() {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--pattern' && args[i + 1]) return args[i + 1];
  }
  return '';
}

const filter = () => {
  const searchPattern = parseArgs();
  let buffer = '';
  const transform = new Transform({
    transform(chunk, enc, cb) {
      buffer += chunk.toString();
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (line.includes(searchPattern)) {
          this.push(line + '\n');
        }
      }
      cb();
    },
    flush(cb) {
      if (buffer && buffer.includes(searchPattern)) {
        this.push(buffer + '\n');
      }
      cb();
    },
  });
  process.stdin.pipe(transform).pipe(process.stdout);
};

filter();
