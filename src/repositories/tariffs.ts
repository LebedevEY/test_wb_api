import knex from "#postgres/knex.js";

export async function upsertDailyTariffs(day: string, rows: { coef: number; payload: any }[]) {
    await knex.transaction(async (trx: any) => {
        await trx("tariffs_daily")
            .insert({ day })
            .onConflict(["day"]).ignore();
        await trx("tariffs_daily").where({ day }).update({ updated_at: trx.fn.now() });
        await trx("tariffs_daily_rows").where({ day }).del();
        if (rows.length) {
            const sorted = [...rows].sort((a, b) => a.coef - b.coef);
            await trx("tariffs_daily_rows").insert(
                sorted.map((r) => ({ day, coef: r.coef, payload: r.payload }))
            );
        }
    });
}

export async function getDailyTariffs(day: string) {
    const rows = await knex("tariffs_daily_rows").select(["coef", "payload"]).where({ day }).orderBy("coef", "asc");
    return rows;
}

export async function listSpreadsheetIds(): Promise<string[]> {
    const rows = await knex("spreadsheets").select(["spreadsheet_id"]);
    return rows.map((r: any) => r.spreadsheet_id);
}

export async function addSpreadsheet(spreadsheetId: string): Promise<void> {
    await knex("spreadsheets")
        .insert({ spreadsheet_id: spreadsheetId })
        .onConflict(["spreadsheet_id"]).ignore();
}

export async function removeSpreadsheet(spreadsheetId: string): Promise<void> {
    await knex("spreadsheets").where({ spreadsheet_id: spreadsheetId }).del();
}

export type SpreadsheetTarget = {
    spreadsheet_id: string;
    client_email?: string | null;
    private_key?: string | null;
    tab_name?: string | null;
};

export async function listSpreadsheets(): Promise<SpreadsheetTarget[]> {
    const rows = await knex("spreadsheets").select(["spreadsheet_id", "client_email", "private_key", "tab_name"]);
    return rows as SpreadsheetTarget[];
}

export async function upsertSpreadsheet(target: SpreadsheetTarget): Promise<void> {
    await knex("spreadsheets")
        .insert(target)
        .onConflict(["spreadsheet_id"]) // если уже есть — обновим поля
        .merge({
            client_email: target.client_email ?? null,
            private_key: target.private_key ?? null,
            tab_name: target.tab_name ?? null,
        });
}

