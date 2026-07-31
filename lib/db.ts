import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not configured");

const globalForDb = globalThis as unknown as { pool?: Pool };
export const pool = globalForDb.pool ?? new Pool({
  connectionString,
  ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: false } : undefined,
  max: 10,
});
if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export type Company = {
  source_id: string; name: string; category: string; city: string; address: string;
  rating: string | null; reviews_count: number; site: string | null; phone: string | null;
  total_count: number;
};

export async function getCities(): Promise<string[]> {
  const { rows } = await pool.query<{ city: string }>("SELECT DISTINCT city FROM companies ORDER BY city");
  return rows.map((row) => row.city);
}

export async function getCompanies(params: { query: string; city: string; page: number; limit: number }) {
  const offset = (params.page - 1) * params.limit;
  const { rows } = await pool.query<Company>({
    text: `SELECT source_id, name, category, city, address, rating, reviews_count, site, phone,
                  COUNT(*) OVER()::int AS total_count
           FROM companies
           WHERE ($1 = '' OR name ILIKE '%' || $1 || '%')
             AND ($2 = '' OR city = $2)
           ORDER BY name, source_id
           LIMIT $3 OFFSET $4`,
    values: [params.query, params.city, params.limit, offset],
  });
  return { companies: rows, total: rows[0]?.total_count ?? 0 };
}
