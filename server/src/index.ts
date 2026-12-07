import { createApp } from "./app";
import { env } from "./lib/env";

try {
  process.loadEnvFile?.();
} catch {
  // Ignore when .env is absent and env vars are injected externally
}

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`ShopEasy API listening on http://localhost:${env.PORT}`);
});
