import { boot } from 'quasar/wrappers';
import { createPinia } from 'pinia';
import type { App } from 'vue'; // <-- import type для типов

export default boot(({ app }: { app: App }) => {
  const pinia = createPinia();
  app.use(pinia);
});

