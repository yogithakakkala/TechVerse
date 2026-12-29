// Progress sync API: Fastify + SQLite. All SQL is here, so moving to PostgreSQL only touches this file.
import Fastify from 'fastify';
import { DatabaseSync } from 'node:sqlite';

const list = { type: 'array', maxItems: 5000, items: { type: 'string', maxLength: 100 } };
const schema = {
  params: { type: 'object', properties: { id: { type: 'string', format: 'uuid' } } },
};

export function buildApp(file = 'progress.db') {
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE IF NOT EXISTS progress (id TEXT PRIMARY KEY, data TEXT NOT NULL)');
  const app = Fastify({ bodyLimit: 256 * 1024 });
  const origin = process.env.ALLOW_ORIGIN ?? 'http://localhost:5173';
  app.addHook('onRequest', async (req, reply) => {
    reply.header('access-control-allow-origin', origin).header('access-control-allow-methods', 'GET, PUT').header('access-control-allow-headers', 'content-type');
    if (req.method === 'OPTIONS') return reply.code(204).send();
  });
  app.options('/*', async () => null);
  // The id is a random UUID made by the browser and works like a secret link. Add real accounts before public use.
  app.get('/api/progress/:id', { schema }, async (req, reply) => {
    const row = db.prepare('SELECT data FROM progress WHERE id = ?').get(req.params.id);
    return row ? JSON.parse(row.data) : reply.code(404).send({ error: 'No saved progress' });
  });
  app.put('/api/progress/:id', { schema: { ...schema, body: { type: 'object', required: ['done', 'bookmarks', 'recent'], additionalProperties: false, properties: { done: list, bookmarks: list, recent: list } } } }, async req => {
    db.prepare('INSERT INTO progress (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data').run(req.params.id, JSON.stringify(req.body));
    return { saved: true };
  });
  return app;
}
