import { createApp } from './app.mjs';
import { config } from './config.mjs';

createApp().listen(config.port, '0.0.0.0', () => {
  console.log(`GradStudio API listening on ${config.port}`);
});
