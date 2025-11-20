import { env } from './env';
import { buildApp } from './app';

buildApp()
  .then(async (app) => {
    const addr = await app.listen({ port: env.port, host: '0.0.0.0' });
    app.log.info(`Listening on ${addr}`);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
