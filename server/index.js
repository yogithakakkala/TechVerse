import { buildApp } from './app.js';

await buildApp().listen({ port: Number(process.env.PORT ?? 3001) });
console.log('Progress API on port', process.env.PORT ?? 3001);
