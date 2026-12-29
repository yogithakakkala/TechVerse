/** A one-weight loss curve with a shallow and a deep valley, for teaching gradient descent. */
export const curve = (w: number) => 0.05 * w ** 4 - 0.4 * w ** 2 + 0.2 * w + 1.3;
export const curveSlope = (w: number) => 0.2 * w ** 3 - 0.8 * w + 0.2;
export const descend = (w: number, rate: number) => w - rate * curveSlope(w);
