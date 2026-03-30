import { db } from "./connection.ts"
import { users, habits, habitTags, entries, tags } from "./schema.ts";

async function seed() {
    console.log('🌱 Starting database seed...')
    try {
        console.log("Clearing existing data...");
        await db.delete(entries);
        await db.delete(habitTags);
        await db.delete(habits);
        await db.delete(tags);
        await db.delete(users);

        console.log('Creating demo users...');
        const [demoUser] = await db.insert(users)
            .values({
                firstName: "Yuji",
                lastName: "Itadori",
                username: "yujita",
                password: "Password@1",
                email: "yujita@habbittracker.com"
            })
            .returning();
        
        const [exerciseHabit] = await db.insert(habits)
            .values({
                userId: demoUser.id,
                name: "Excersise",
                description: "Daily workout routine",
                frequency: "daily",
                targetCount: 1,
            })
            .returning();
        
        const [healthTag] = await db.insert(tags)
            .values({
                name: "Health",
                color: '#10B981',
            }).returning();
        
        await db.insert(habitTags).values({
            habitId: exerciseHabit.id,
            tagId: healthTag.id
        });

        console.log('Adding completion entries...');
        const today = new Date();
        today.setHours(12, 0, 0, 0);

         for (let i = 0; i < 7; i++) {
             const date = new Date(today);
             date.setDate(date.getDate() - i);
             await db.insert(entries).values({
                 habitId: exerciseHabit.id,
                 completionDate: date,
                 note: i === 0 ? 'Great workout today!' : null,
             });
        };

        console.log('✅ Database seeded successfully!');
        console.log('\n📊 Seed Summary:');
        console.log('\n🔑 Login Credentials:');
        console.log(`Email: ${demoUser.email}`);
        console.log(`Password: ${demoUser.password}`);

    } catch (error) {
        console.error('❌ Seed failed:', error);
        throw error; 
    }
}

// Run seed if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seed()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
};

export { seed };