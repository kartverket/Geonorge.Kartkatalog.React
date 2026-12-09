import basicSsl from "@vitejs/plugin-basic-ssl";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const useHttps = env.HTTPS === "true";
  // Accepts "/old", "old" or "/old/"; Vite requires leading and trailing slash
  const basePath = `/${(env.BASE_PATH || "").replace(/^\/+|\/+$/g, "")}/`.replace(/\/+/g, "/");

  return {
    // Sets the meta.env.BASE_URL to our basePath value
    base: basePath,
    plugins: [react(), ...(useHttps ? [basicSsl()] : [])],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
    //Demper deprecation warnings fra r_map
    css: {
      preprocessorOptions: {
        scss: {
          quietDeps: true,
          silenceDeprecations: ["import", "global-builtin"],
        },
      },
    },
    server: {
      https: useHttps,
    },
    preview: {
      https: useHttps,
    },
  };
});
