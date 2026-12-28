import { createDb } from "./client";
import { seed } from "./seed-data";

await seed(createDb());
console.log("Seed complete.");
