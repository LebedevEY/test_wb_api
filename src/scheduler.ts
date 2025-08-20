import env from "#config/env/env.js";
import { fetchTariffs } from "#services/wb.js";
import { upsertDailyTariffs, getDailyTariffs, listSpreadsheets } from "#repositories/tariffs.js";

function today() {
    const d = new Date();
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

export async function tickOnce() {
    const items = await fetchTariffs();
    const day = today();
    await upsertDailyTariffs(day, items);
    const rows = await getDailyTariffs(day);
    const spreadsheets = await listSpreadsheets();
    for (const s of spreadsheets) {
        try {
            const { writeTariffsWithCreds } = await import("#services/sheets.js");
            const base = s.tab_name ?? env.SHEET_TAB_NAME!;
            const tab = `${base}_${day}`;
            await writeTariffsWithCreds(
                s.spreadsheet_id,
                tab,
                rows,
                { client_email: s.client_email ?? undefined, private_key: s.private_key ?? undefined }
            );
        } catch (e) {
            console.error("Sheets export failed", s.spreadsheet_id, e);
        }
    }
}

export function startScheduler() {
    const hourMs = 60 * 60 * 1000;
    tickOnce().catch((e) => console.error("Tick error", e));
    setInterval(() => {
        tickOnce().catch((e) => console.error("Tick error", e));
    }, hourMs);
}
