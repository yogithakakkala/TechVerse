/** A small, real fully-connected network. Pure functions, no UI. */
export type Activation = 'sigmoid' | 'tanh' | 'relu' | 'step';

export interface Network {
  sizes: number[];          // e.g. [2, 2, 1]
  weights: number[][][];    // weights[l][to][from], l = 0 is input -> first hidden
  biases: number[][];       // biases[l][to]
  hidden: Activation;
  output: Activation;
}

export interface Trace { z: number[][]; a: number[][] } // a[0] is the input; z[0] is empty
export type Sample = { x: number[]; y: number };

export function activate(f: Activation, z: number): number {
  switch (f) {
    case 'sigmoid': return 1 / (1 + Math.exp(-z));
    case 'tanh': return Math.tanh(z);
    case 'relu': return Math.max(0, z);
    case 'step': return z >= 0 ? 1 : 0;
  }
}

/** Derivative with respect to z. Step is 0 almost everywhere, so it cannot learn by gradient descent. */
export function slope(f: Activation, z: number): number {
  const a = activate(f, z);
  switch (f) {
    case 'sigmoid': return a * (1 - a);
    case 'tanh': return 1 - a * a;
    case 'relu': return z > 0 ? 1 : 0;
    case 'step': return 0;
  }
}

export const activationOf = (net: Network, layer: number) =>
  layer === net.sizes.length - 1 ? net.output : net.hidden;

export function forward(net: Network, x: number[]): Trace {
  const z: number[][] = [[]];
  const a: number[][] = [x.slice()];
  for (let l = 1; l < net.sizes.length; l++) {
    const zl = net.weights[l - 1].map((row, j) =>
      row.reduce((sum, w, i) => sum + w * a[l - 1][i], net.biases[l - 1][j]));
    z.push(zl);
    a.push(zl.map(v => activate(activationOf(net, l), v)));
  }
  return { z, a };
}

/** Seeded generator so "new random weights" is repeatable and testable. */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomNetwork(sizes: number[], hidden: Activation, seed: number): Network {
  const r = rng(seed);
  const rand = () => Math.round((r() * 2 - 1) * 100) / 100;
  return {
    sizes, hidden, output: 'sigmoid',
    weights: sizes.slice(1).map((n, l) => Array.from({ length: n }, () => Array.from({ length: sizes[l] }, rand))),
    biases: sizes.slice(1).map(n => Array.from({ length: n }, rand)),
  };
}

/** Binary cross-entropy averaged over samples. */
export function loss(net: Network, data: Sample[]): number {
  return data.reduce((sum, { x, y }) => {
    const p = Math.min(1 - 1e-9, Math.max(1e-9, forward(net, x).a.at(-1)![0]));
    return sum - (y * Math.log(p) + (1 - y) * Math.log(1 - p));
  }, 0) / data.length;
}

export const accuracy = (net: Network, data: Sample[]) =>
  data.filter(s => (forward(net, s.x).a.at(-1)![0] >= 0.5 ? 1 : 0) === s.y).length / data.length;

/** Backpropagation for sigmoid output + cross-entropy (output delta is simply p - y). */
export function gradients(net: Network, data: Sample[]) {
  if (net.output !== 'sigmoid') throw new Error('Training needs a sigmoid output');
  const gw = net.weights.map(layer => layer.map(row => row.map(() => 0)));
  const gb = net.biases.map(layer => layer.map(() => 0));
  const L = net.sizes.length - 1;
  for (const { x, y } of data) {
    const { z, a } = forward(net, x);
    let delta = [a[L][0] - y];
    for (let l = L; l >= 1; l--) {
      delta.forEach((d, j) => {
        gb[l - 1][j] += d / data.length;
        a[l - 1].forEach((input, i) => { gw[l - 1][j][i] += (d * input) / data.length; });
      });
      if (l > 1) {
        delta = z[l - 1].map((zi, i) =>
          slope(net.hidden, zi) * delta.reduce((s, d, j) => s + d * net.weights[l - 1][j][i], 0));
      }
    }
  }
  return { gw, gb };
}

export function trainStep(net: Network, data: Sample[], rate: number): Network {
  const { gw, gb } = gradients(net, data);
  return {
    ...net,
    weights: net.weights.map((layer, l) => layer.map((row, j) => row.map((w, i) => w - rate * gw[l][j][i]))),
    biases: net.biases.map((layer, l) => layer.map((b, j) => b - rate * gb[l][j])),
  };
}

export const truthTable = (f: (a: number, b: number) => number): Sample[] =>
  [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => ({ x: [a, b], y: f(a, b) }));

/** Hand-built XOR: h1 behaves like OR, h2 like AND, output = OR and not AND. */
export const xorByHand = (): Network => ({
  sizes: [2, 2, 1], hidden: 'step', output: 'step',
  weights: [[[1, 1], [1, 1]], [[1, -1]]],
  biases: [[-0.5, -1.5], [-0.5]],
});
