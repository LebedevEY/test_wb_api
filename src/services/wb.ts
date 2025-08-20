import env from "#config/env/env.js";
import axios from "axios";

function findNumericByKeys(obj: any, keys: string[]): number | undefined {
    for (const k of keys) {
        const v = obj?.[k];
        if (typeof v === "number" && Number.isFinite(v)) return v;
        if (typeof v === "string") {
            const num = Number(v.replace(/\s+/g, "").replace(",", "."));
            if (Number.isFinite(num)) return num;
        }
        if (v != null && typeof v === "object") {
            const nested = findNumericByKeys(v, keys);
            if (typeof nested === "number") return nested;
        }
    }
    return undefined;
}

export async function fetchTariffs(): Promise<{ coef: number; payload: any }[]> {
    const headers: Record<string, string> = {
        [env.WB_AUTH_HEADER || "Authorization"]: env.WB_TOKEN || "",
    };
    const now = new Date()
    const yyyy = now.getUTCFullYear()
    const mm = String(now.getUTCMonth() + 1).padStart(2, "0")
    const dd = String(now.getUTCDate()).padStart(2, "0")
    const date = `${yyyy}-${mm}-${dd}`
    let json: any;
    try {
        const res = await axios.get(env.WB_API_URL || "", { headers, params: { date } });
        console.log(res.data);
        json = res.data;
    } catch (e: any) {
        const status = e?.response?.status;
        const data = e?.response?.data;
        const msg = typeof data === "string" ? data : JSON.stringify(data);
        throw new Error(`WB API error ${status ?? "unknown"}: ${msg ?? e?.message ?? "request failed"}`);
    }
    const list = json?.response?.data?.warehouseList;
    const asArray = Array.isArray(list) ? list : [];
    const items = asArray
        .map((x: any) => {
            const coef = findNumericByKeys(x, [
                "coef",
                "coefficient",
                "boxDeliveryCoefExpr",
                "boxDeliveryMarketplaceCoefExpr",
                "boxStorageCoefExpr",
            ]);
            return typeof coef === "number" && Number.isFinite(coef) ? { coef, payload: x } : null;
        })
        .filter(Boolean) as { coef: number; payload: any }[];
    return items;
}
