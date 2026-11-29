import { simulate } from './network.js';
for (const window of [1, 4, 8]) {
  const { timeline, ...stats } = simulate({ window, loss: 0.3, seed: 42 });
  console.log(JSON.stringify({ window, ...stats }));
}
