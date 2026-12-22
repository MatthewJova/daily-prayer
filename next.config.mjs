import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import createNextPWA, {
  runtimeCaching as defaultRuntimeCaching,
} from "@ducanh2912/next-pwa";

const withPWA = createNextPWA({
  dest: "public",
  registerType: "autoUpdate",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  workboxOptions: {
    disableDevLogs: true,
    runtimeCaching: [
      {
        urlPattern: /^\/api\/prayers(\?|$)/,
        handler: "NetworkOnly",
        method: "GET",
      },
      ...defaultRuntimeCaching,
    ],
  },
});

export default withPWA({
  reactStrictMode: true,
  outputFileTracingRoot: dirname(fileURLToPath(import.meta.url)),
});
