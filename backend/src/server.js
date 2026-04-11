import { createApp } from './app.js';
import { env } from './config/env.js';

const { httpServer } = createApp();

httpServer.listen(env.port, () => {
  console.log(`OMA backend listening on http://localhost:${env.port}`);
});
