import { describe, expect, it } from 'vitest';
import { accuracy, forward, gradients, loss, randomNetwork, trainStep, truthTable, xorByHand } from '../src/engine/network';
import { curveSlope, curve, descend } from '../src/engine/descent';

const xor = truthTable((a, b) => a ^ b);

describe('forward', () => {
  it('computes XOR with the hand-set weights', () => {
    for (const s of xor) expect(forward(xorByHand(), s.x).a.at(-1)![0]).toBe(s.y);
  });
});

describe('backpropagation', () => {
  it('matches numerical gradients', () => {
    for (const hidden of ['sigmoid', 'tanh'] as const) {
      const net = randomNetwork([2, 3, 2, 1], hidden, 7);
      const { gw, gb } = gradients(net, xor);
      const h = 1e-5;
      const numeric = (bump: (n: typeof net, d: number) => void) => {
        const up = structuredClone(net), down = structuredClone(net);
        bump(up, h); bump(down, -h);
        return (loss(up, xor) - loss(down, xor)) / (2 * h);
      };
      net.weights.forEach((layer, l) => layer.forEach((row, j) => {
        row.forEach((_, i) => expect(gw[l][j][i]).toBeCloseTo(numeric((n, d) => { n.weights[l][j][i] += d; }), 6));
        expect(gb[l][j]).toBeCloseTo(numeric((n, d) => { n.biases[l][j] += d; }), 6);
      }));
    }
  });
  it('learns XOR from the default seed', () => {
    let net = randomNetwork([2, 4, 1], 'tanh', 3);
    for (let i = 0; i < 2000; i++) net = trainStep(net, xor, 0.5);
    expect(accuracy(net, xor)).toBe(1);
  });
});

describe('gradient descent curve', () => {
  it('has a correct derivative and goes downhill with a small rate', () => {
    expect(curveSlope(1.3)).toBeCloseTo((curve(1.30001) - curve(1.29999)) / 2e-5, 5);
    expect(curve(descend(3, 0.1))).toBeLessThan(curve(3));
  });
});
