import { describe, expect, it } from 'vitest';
import { api, confusion, corpus, findPath, kmeansStep, learnMerges, polyfit, rank, softmax, sql, tokenize } from '../src/engine/sims';

describe('simulators', () => {
  it('tokenizer keeps every character', () => {
    const m = learnMerges(corpus, 40);
    expect(tokenize('learning tokens, quickly!', m).join('')).toBe('learningtokens,quickly!');
    expect(tokenize('the', m)).toEqual(['the']);
  });
  it('retrieval ranks the matching document first', () => {
    expect(rank('how many vacation days', ['Office hours are 9 to 5.', 'Staff get 20 vacation days a year.'])[0].i).toBe(1);
  });
  it('API returns correct status codes', () => {
    const db = [{ id: 1, title: 'A' }];
    expect(api(db, 'GET', '/books/9', '', false).status).toBe(404);
    expect(api(db, 'POST', '/books', '{"title":"B"}', false).status).toBe(401);
    expect(api(db, 'POST', '/books', 'oops', true).status).toBe(400);
    expect(api(db, 'POST', '/books', '{"title":"B"}', true)).toMatchObject({ status: 201, body: { id: 2 } });
    expect(api(db, 'DELETE', '/books/1', '', true).db).toEqual([]);
  });
  it('SQL filters, orders and counts', () => {
    const t = { users: [{ id: 1, name: 'a', age: 30 }, { id: 2, name: 'b', age: 20 }] };
    expect(sql("SELECT name FROM users WHERE age > 10 ORDER BY age", t)).toEqual([{ name: 'b' }, { name: 'a' }]);
    expect(sql('select count(*) from users where name = \'a\';', t)).toEqual([{ count: 1 }]);
    expect(() => sql('DROP TABLE users', t)).toThrow();
  });
  it('BFS and A* find equally short paths', () => {
    const walls = new Set([1, 6]);
    const a = findPath(5, 5, walls, 0, 4, 'A*'), b = findPath(5, 5, walls, 0, 4, 'BFS');
    expect(a.path.length).toBe(b.path.length);
    expect(a.path[0]).toBe(0);
  });
  it('statistics', () => {
    expect(kmeansStep([[0, 0], [2, 0], [10, 0]], [[0, 0], [9, 0]]).centres).toEqual([[1, 0], [10, 0]]);
    const c = polyfit([[-1, -1], [0, 1], [1, 3]], 1);
    expect(c[0]).toBeCloseTo(1); expect(c[1]).toBeCloseTo(2);
    expect(confusion([{ score: 0.9, y: 1 }, { score: 0.8, y: 0 }], 0.5).precision).toBe(0.5);
    expect(softmax([1, 1])).toEqual([0.5, 0.5]);
  });
});
