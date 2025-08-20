/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    await knex.schema.alterTable("spreadsheets", (table) => {
        table.string("client_email").nullable();
        table.text("private_key").nullable();
        table.string("tab_name").nullable();
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    await knex.schema.alterTable("spreadsheets", (table) => {
        table.dropColumn("client_email");
        table.dropColumn("private_key");
        table.dropColumn("tab_name");
    });
}
