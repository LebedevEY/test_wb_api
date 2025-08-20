export async function up(knex) {
    await knex.schema.createTable("tariffs_daily", (table) => {
        table.date("day").primary();
        table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
    });
    await knex.schema.createTable("tariffs_daily_rows", (table) => {
        table.increments("id").primary();
        table.date("day").notNullable().references("day").inTable("tariffs_daily").onDelete("CASCADE");
        table.decimal("coef", 10, 4).notNullable();
        table.jsonb("payload").notNullable();
        table.index(["day"]);
        table.index(["coef"]);
    });
}

export async function down(knex) {
    await knex.schema.dropTableIfExists("tariffs_daily_rows");
    await knex.schema.dropTableIfExists("tariffs_daily");
}
