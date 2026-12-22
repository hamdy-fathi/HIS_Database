// A repeatable random number generator (0 to 1): the made-up data looks varied but is the same
// every time the server starts, so a rehearsed demo stays the same demo.
export function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
