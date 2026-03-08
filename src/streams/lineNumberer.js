import { Transform } from 'node:stream';

const lineNumberer = () => {
  let lineNo = 1;
  const transform = new Transform({
    transform(chunk, enc, cb) {
      const str = chunk.toString();
      const lines = str.split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (i === lines.length - 1 && !str.endsWith('\n')) {
          this._last = (this._last || '') + lines[i];
          break;
        }
        const prefix = this._last ? this._last + lines[i] : lines[i];
        this._last = null;
        this.push(`${lineNo++} | ${prefix}\n`);
      }
      cb();
    },
    flush(cb) {
      if (this._last != null) {
        this.push(`${lineNo} | ${this._last}\n`);
      }
      cb();
    },
  });
  process.stdin.pipe(transform).pipe(process.stdout);
};

lineNumberer();
