import fs from "node:fs";
import { isDatabaseConfigured } from "./index";
import { listGames, getLessons } from "./store";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
} else if (fs.existsSync(".env")) {
  process.loadEnvFile(".env");
}

async function main() {
  if (!isDatabaseConfigured()) {
    console.log(
      "DATABASE_URL is not set. Seed data is ready for local dev store; set DATABASE_URL in .env.local to seed Neon PostgreSQL."
    );
    return;
  }
  const games = await listGames();
  const lessons = await getLessons();
  console.log(`Seeded Neon PostgreSQL: ${games.length} games, ${lessons.length} lessons.`);
}

main().catch((err) => {
  console.error("Failed to seed database:", err);
  process.exit(1);
});
