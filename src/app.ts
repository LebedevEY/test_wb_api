import knex, { migrate, seed } from "#postgres/knex.js";
import env from "#config/env/env.js";
import { startScheduler } from "#scheduler.js";

if (env.NODE_ENV !== "production") {
    await migrate.latest();
    await seed.run();
    console.log("All migrations and seeds have been run");
} else {
    console.log("Production mode: migrations and seeds are not executed automatically");
}

startScheduler();