import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

export default defineConfig({
  accountId: "17fff2fe8a54e919297c17ef2f19d389",
  worker: {
    name: "vps-dashboard",
    entrypoint,
    compatibilityDate: "2026-12-13",
    workersDev: true,
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "single-page-application",
      runWorkerFirst: true,
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        id: "a5a49629-e039-4e03-87ac-774e1c77a3b4",
        name: "vps-dashboard-db",
      }),
      SESSION_SECRET: bindings.secret(),
    },
  },
});
