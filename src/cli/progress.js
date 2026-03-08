function parseArgs() {
  const args = process.argv.slice(2);
  const barConfig = { duration: 5000, interval: 100, length: 30, color: null };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--duration' && args[i + 1]) barConfig.duration = parseInt(args[i + 1], 10);
    if (args[i] === '--interval' && args[i + 1]) barConfig.interval = parseInt(args[i + 1], 10);
    if (args[i] === '--length' && args[i + 1]) barConfig.length = parseInt(args[i + 1], 10);
    if (args[i] === '--color' && args[i + 1]) {
      const hex = args[i + 1];
      if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
        barConfig.color = {
          r: parseInt(hex.slice(1, 3), 16),
          g: parseInt(hex.slice(3, 5), 16),
          b: parseInt(hex.slice(5, 7), 16),
        };
      }
    }
  }
  return barConfig;
}

const progress = () => {
  const { duration, interval, length, color } = parseArgs();
  const steps = Math.ceil(duration / interval);
  let step = 0;
  const colorStart = color ? `\x1b[38;2;${color.r};${color.g};${color.b}m` : '';
  const colorEnd = color ? '\x1b[0m' : '';
  const id = setInterval(() => {
    step++;
    const pct = Math.min(100, Math.round((step / steps) * 100));
    const filled = Math.round((pct / 100) * length);
    const bar = '█'.repeat(filled) + ' '.repeat(length - filled);
    process.stdout.write(`\r[${colorStart}${bar.slice(0, filled)}${colorEnd}${bar.slice(filled)}] ${pct}%`);
    if (step >= steps) {
      clearInterval(id);
      console.log('\nDone!');
    }
  }, interval);
};

progress();
