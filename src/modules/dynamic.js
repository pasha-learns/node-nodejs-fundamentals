import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dynamic = async () => {
  const pluginName = process.argv[2];
  if (!pluginName) {
    console.log('Plugin not found');
    process.exit(1);
  }
  const pluginPath = path.join(__dirname, 'plugins', `${pluginName}.js`);
  try {
    const plugin = await import(pluginPath);
    const output = plugin.run();
    console.log(output);
  } catch {
    console.log('Plugin not found');
    process.exit(1);
  }
};

await dynamic();
