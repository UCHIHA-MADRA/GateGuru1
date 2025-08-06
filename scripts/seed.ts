import { seedDatabase } from "../server/seedData";

async function runSeed() {
  try {
    console.log("🌱 Starting database seeding process...");
    const result = await seedDatabase();
    console.log("✅ Seeding completed successfully!");
    console.log(`📊 Results: ${result.subjects} subjects, ${result.questions} questions`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

runSeed();