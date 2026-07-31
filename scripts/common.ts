import type { PoolClient } from "pg";

export type CompanyInput = { sourceId:string; name:string; category:string; city:string; address:string; rating:number|null; reviewsCount:number; site:string|null; phone:string|null; sourceBatch:string };
export const normalize = (value: string) => value.trim().replace(/\s+/g, " ");
export const dedupeKey = (r: Pick<CompanyInput,"name"|"city"|"address">) => [r.name,r.city,r.address].map(v=>normalize(v).toLocaleLowerCase("ru-RU")).join("|");

export async function upsertCompany(client: PoolClient, row: CompanyInput) {
  await client.query({
    text: `INSERT INTO companies (source_id,name,category,city,address,rating,reviews_count,site,phone,dedupe_key,source_batch)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
           ON CONFLICT (source_id) DO UPDATE SET name=EXCLUDED.name,category=EXCLUDED.category,city=EXCLUDED.city,
             address=EXCLUDED.address,rating=EXCLUDED.rating,reviews_count=EXCLUDED.reviews_count,site=EXCLUDED.site,
             phone=EXCLUDED.phone,dedupe_key=EXCLUDED.dedupe_key,source_batch=EXCLUDED.source_batch,updated_at=now()`,
    values: [row.sourceId,row.name,row.category,row.city,row.address,row.rating,row.reviewsCount,row.site,row.phone,dedupeKey(row),row.sourceBatch],
  });
}
