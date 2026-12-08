import { createApp } from './app.js';
import { loadConfig } from './config.js';

const config = loadConfig();

createApp(config).listen(config.port, () => {
  console.log(`InfoDay API: http://localhost:${config.port}/api (news mode: ${config.newsMode})`);
});
