import { migrate, seed } from "#postgres/knex.js";
import { addSpreadsheet, removeSpreadsheet, listSpreadsheetIds, upsertSpreadsheet } from "#repositories/tariffs.js";
import { Command } from "commander";
const program = new Command();

program
    .command("migrate")
    .argument("[type]", "latest|rollback|status|down|up|list")
    .argument("[arg]", "version")
    .action(async (action, arg) => {
        if (!action) return;
        if (action === "latest") await migrate.latest();
        if (action === "rollback") await migrate.rollback();
        if (action === "down") await migrate.down(arg);
        if (action === "up") await migrate.up(arg);
        if (action === "list") await migrate.list();
        if (action === "make") await migrate.make(arg);
        process.exit(0);
    });
program.command("seed [action] [arg]").action(async (action, arg) => {
    if (!action) return;
    if (action === "run") await seed.run();
    if (action === "make") await seed.make(arg);
    process.exit(0);
});
program
    .command("spreadsheets")
    .argument("<action>", "list|add|remove")
    .argument("[id]", "spreadsheetId для add/remove")
    .action(async (action, id) => {
        if (action === "list") {
            const list = await listSpreadsheetIds();
            if (!list.length) {
                console.log("No spreadsheets configured");
            } else {
                for (const s of list) console.log(s);
            }
            process.exit(0);
        }
        if (action === "add") {
            if (!id) {
                console.error("Please provide spreadsheetId");
                process.exit(1);
            }
            await addSpreadsheet(id);
            console.log("Added:", id);
            process.exit(0);
        }
        if (action === "remove") {
            if (!id) {
                console.error("Please provide spreadsheetId");
                process.exit(1);
            }
            await removeSpreadsheet(id);
            console.log("Removed:", id);
            process.exit(0);
        }
    });
program
    .command("spreadsheets:upsert")
    .argument("<id>", "spreadsheetId")
    .option("--email <email>", "client_email сервисного аккаунта")
    .option("--key <key>", "private_key сервисного аккаунта")
    .option("--tab <tab>", "имя вкладки, если нужно переопределить")
    .action(async (id, opts: { email?: string; key?: string; tab?: string }) => {
        await upsertSpreadsheet({
            spreadsheet_id: id,
            client_email: opts.email ?? null,
            private_key: opts.key ?? null,
            tab_name: opts.tab ?? null,
        });
        console.log("Upserted:", id);
        process.exit(0);
    });
program.command("default", { isDefault: true }).action(() => {});
program.parse();
