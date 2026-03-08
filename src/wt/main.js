import { Worker } from 'worker_threads';
import { readFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function mergeSortedArrays(arrays) {
  const result = [];
  const indices = arrays.map(() => 0);
  while (true) {
    let minVal = Infinity;
    let minIdx = -1;
    for (let i = 0; i < arrays.length; i++) {
      if (indices[i] < arrays[i].length && arrays[i][indices[i]] < minVal) {
        minVal = arrays[i][indices[i]];
        minIdx = i;
      }
    }
    if (minIdx < 0) break;
    result.push(minVal);
    indices[minIdx]++;
  }
  return result;
}

const main = async () => {
  const dataPath = path.join(process.cwd(), 'data.json');
  const numbers = JSON.parse(await readFile(dataPath, 'utf-8'));
  const numWorkers = availableParallelism();
  const chunkSize = Math.ceil(numbers.length / numWorkers);
  const chunks = [];
  for (let i = 0; i < numWorkers; i++) {
    chunks.push(numbers.slice(i * chunkSize, (i + 1) * chunkSize));
  }
  const workerPath = path.join(__dirname, 'worker.js');
  const sortedChunks = await Promise.all(
    chunks.map(
      (chunk) =>
        new Promise((resolve, reject) => {
          const worker = new Worker(workerPath, { workerData: null });
          worker.on('message', resolve);
          worker.on('error', reject);
          worker.postMessage(chunk);
        })
    )
  );
  const merged = mergeSortedArrays(sortedChunks);
  console.log(merged);
};

await main();
