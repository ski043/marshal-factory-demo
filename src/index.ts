import { createApp } from "./app";

const server = Bun.serve({ port: Number(process.env.PORT ?? 3000), fetch: createApp() });
console.log(`linkshelf on http://localhost:${server.port}`);
