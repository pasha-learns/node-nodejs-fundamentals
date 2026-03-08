import * as readline from 'node:readline';

const interactive = () => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const goodbye = () => {
    console.log('Goodbye!');
    rl.close();
    process.exit(0);
  };
  rl.on('SIGINT', goodbye);
  rl.on('close', goodbye);
  const prompt = () => {
    rl.question('> ', (line) => {
      const cmd = (line || '').trim().toLowerCase();
      if (cmd === 'uptime') {
        console.log(`Uptime: ${process.uptime().toFixed(2)}s`);
      } else if (cmd === 'cwd') {
        console.log(process.cwd());
      } else if (cmd === 'date') {
        console.log(new Date().toISOString());
      } else if (cmd === 'exit') {
        goodbye();
        return;
      } else if (cmd) {
        console.log('Unknown command');
      }
      prompt();
    });
  };
  prompt();
};

interactive();
