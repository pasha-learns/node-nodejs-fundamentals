import { spawn } from 'node:child_process';

const execCommand = () => {
  const command = process.argv[2];
  if (!command) {
    process.exit(1);
  }
  const child = spawn('sh', ['-c', command], {
    stdio: ['inherit', 'inherit', 'inherit'],
    env: process.env,
  });
  child.on('exit', (code, signal) => {
    if (signal) {
      process.exit(1);
    }
    process.exit(code ?? 0);
  });
};

execCommand();
