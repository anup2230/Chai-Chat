import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache yet: pages render per request and events are fetched live.
export default defineCloudflareConfig();
