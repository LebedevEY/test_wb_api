import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();

const envSchema = z.object({
    NODE_ENV: z.union([z.undefined(), z.enum(["development", "production"])]),
    POSTGRES_HOST: z.union([z.undefined(), z.string()]),
    POSTGRES_PORT: z
        .string()
        .regex(/^[0-9]+$/)
        .transform((value: string) => parseInt(value)),
    POSTGRES_DB: z.string(),
    POSTGRES_USER: z.string(),
    POSTGRES_PASSWORD: z.string(),
    APP_PORT: z.union([
        z.undefined(),
        z
            .string()
            .regex(/^[0-9]+$/)
            .transform((value: string) => parseInt(value)),
    ]),
    WB_API_URL: z.union([z.undefined(), z.string()]).transform((v: string | undefined) => v ?? "https://common-api.wildberries.ru/api/v1/tariffs/box"),
    WB_TOKEN: z.union([z.undefined(), z.string()]),
    WB_AUTH_HEADER: z.union([z.undefined(), z.string()]).transform((v: string | undefined) => v ?? "Authorization"),
    GOOGLE_CLIENT_EMAIL: z.union([z.undefined(), z.string()]),
    GOOGLE_PRIVATE_KEY: z.union([z.undefined(), z.string()]),
    SHEET_TAB_NAME: z.union([z.undefined(), z.string()]).transform((v: string | undefined) => v ?? "stocks_coefs"),
});

const env = envSchema.parse({
    POSTGRES_HOST: process.env.POSTGRES_HOST,
    POSTGRES_PORT: process.env.POSTGRES_PORT,
    POSTGRES_DB: process.env.POSTGRES_DB,
    POSTGRES_USER: process.env.POSTGRES_USER,
    POSTGRES_PASSWORD: process.env.POSTGRES_PASSWORD,
    NODE_ENV: process.env.NODE_ENV,
    APP_PORT: process.env.APP_PORT,
    WB_API_URL: process.env.WB_API_URL,
    WB_TOKEN: process.env.WB_TOKEN,
    WB_AUTH_HEADER: process.env.WB_AUTH_HEADER,
    GOOGLE_CLIENT_EMAIL: process.env.GOOGLE_CLIENT_EMAIL,
    GOOGLE_PRIVATE_KEY: process.env.GOOGLE_PRIVATE_KEY,
    SHEET_TAB_NAME: process.env.SHEET_TAB_NAME,
});

export default env;
