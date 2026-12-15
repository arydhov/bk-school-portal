import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({
  // Gunakan default Cloudflare Workers runtime (tanpa R2 cache dulu sampai R2 diaktifkan)
});
