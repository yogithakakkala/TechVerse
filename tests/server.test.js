import { expect, it } from 'vitest';
import { buildApp } from '../server/app.js';

it('saves and returns progress, and rejects bad input', async () => {
  const app = buildApp(':memory:');
  const url = '/api/progress/3f2b8c1e-9a4d-4e7b-8c2a-1d5f6a7b8c9d';
  expect((await app.inject(url)).statusCode).toBe(404);
  const payload = { done: ['rag:Check'], bookmarks: [], recent: ['rag'] };
  expect((await app.inject({ method: 'PUT', url, payload })).statusCode).toBe(200);
  expect((await app.inject(url)).json()).toEqual(payload);
  expect((await app.inject({ method: 'PUT', url, payload: { done: 5 } })).statusCode).toBe(400);
  expect((await app.inject('/api/progress/nope')).statusCode).toBe(400);
  await app.close();
});
