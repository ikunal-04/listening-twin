import { defineConfig } from "drizzle-kit";

// Migrations use the direct (unpooled) Neon connection; the app uses pooled DATABASE_URL.
export default defineConfig({
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: { url: (process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL)! },
});
