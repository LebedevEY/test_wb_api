import env from "#config/env/env.js";
import { google } from "googleapis";
import path from "path";

function getSheetsClient() {
    return getSheetsClientFromCreds(env.GOOGLE_CLIENT_EMAIL, env.GOOGLE_PRIVATE_KEY);
}

export function getSheetsClientFromCreds(email?: string, privateKey?: string) {
    const jwt = new google.auth.GoogleAuth({
        keyFilename: path.resolve(process.cwd(), "service-account.json"),
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    return google.sheets({ version: "v4", auth: jwt });
}

async function ensureTab(sheets: any, spreadsheetId: string, tabName: string): Promise<number> {
    const meta = await sheets.spreadsheets.get({ spreadsheetId });
    const existing = (meta.data.sheets || []).find((s: any) => s.properties?.title === tabName);
    if (existing?.properties?.sheetId != null) return existing.properties.sheetId as number;
    const res = await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: { requests: [{ addSheet: { properties: { title: tabName } } }] },
    });
    const replies = res.data.replies || [];
    const added = replies[0]?.addSheet?.properties?.sheetId;
    return added as number;
}

async function clearTab(sheets: any, spreadsheetId: string, tabName: string) {
    await sheets.spreadsheets.values.clear({ spreadsheetId, range: tabName });
}

export async function writeTariffs(spreadsheetId: string, tabName: string, rows: { coef: number; payload: any }[]) {
    const sheets = getSheetsClient();
    await ensureTab(sheets, spreadsheetId, tabName);
    await clearTab(sheets, spreadsheetId, tabName);
    const values = [["coef", "payload_json"], ...rows.map((r) => [r.coef, JSON.stringify(r.payload)])];
    await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${tabName}!A1:B${values.length}`,
        valueInputOption: "RAW",
        requestBody: { values },
    });
}

export async function writeTariffsWithCreds(
    spreadsheetId: string,
    tabName: string,
    rows: { coef: number; payload: any }[],
    creds?: { client_email?: string | null; private_key?: string | null }
) {
    const sheets = creds?.client_email || creds?.private_key ? getSheetsClientFromCreds(creds?.client_email ?? undefined, creds?.private_key ?? undefined) : getSheetsClient();
    await ensureTab(sheets, spreadsheetId, tabName);
    await clearTab(sheets, spreadsheetId, tabName);
    const values = [["coef", "payload_json"], ...rows.map((r) => [r.coef, JSON.stringify(r.payload)])];
    await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${tabName}!A1:B${values.length}`,
        valueInputOption: "RAW",
        requestBody: { values },
    });
}

export async function writeTariffsMany(
    targets: { spreadsheetId: string; tabName?: string }[],
    fallbackTabName: string,
    rows: { coef: number; payload: any }[]
) {
    for (const t of targets) {
        try {
            await writeTariffs(t.spreadsheetId, t.tabName ?? fallbackTabName, rows);
        } catch (e) {
            console.error("Sheets export failed", t.spreadsheetId, e);
        }
    }
}
