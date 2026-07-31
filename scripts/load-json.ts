import fs from "node:fs/promises"; import path from "node:path"; import { pool } from "../lib/db"; import { dedupeKey, normalize, upsertCompany, type CompanyInput } from "./common";
type ApiItem={id:string;name:string;category:string;city:string;address:string;rating:number|null;reviews_count:number;site:string|null;phone:string|null};
type ApiPage={page:number;per_page:number;total:number;items:ApiItem[]};
const dir=process.argv[2]??"data"; const files=(await fs.readdir(dir)).filter(x=>/^page_\d+\.json$/.test(x)).sort();
if(!files.length) throw new Error(`No page_*.json files in ${dir}`);
const byId=new Map<string,CompanyInput>(); const byNatural=new Map<string,string>(); let raw=0,duplicates=0;
for(const file of files){const page=JSON.parse(await fs.readFile(path.join(dir,file),"utf8")) as ApiPage; for(const item of page.items){raw++;
  if(!item.id||!item.name||!item.category||!item.city||!item.address) throw new Error(`Missing required field in ${file}: ${JSON.stringify(item)}`);
  if(item.rating!==null&&(item.rating<0||item.rating>5)) throw new Error(`Invalid rating for ${item.id}`); if(!Number.isInteger(item.reviews_count)||item.reviews_count<0) throw new Error(`Invalid reviews_count for ${item.id}`);
  const row:CompanyInput={sourceId:normalize(item.id),name:normalize(item.name),category:normalize(item.category),city:normalize(item.city),address:normalize(item.address),rating:item.rating,reviewsCount:item.reviews_count,site:item.site?.trim()||null,phone:item.phone?.trim()||null,sourceBatch:"api_json"};
  const natural=dedupeKey(row); if(byId.has(row.sourceId)||byNatural.has(natural)){duplicates++; continue;} byId.set(row.sourceId,row); byNatural.set(natural,row.sourceId);
}}
const client=await pool.connect(); try{await client.query("BEGIN"); for(const row of byId.values()) await upsertCompany(client,row); await client.query("COMMIT");}catch(e){await client.query("ROLLBACK");throw e;}finally{client.release();await pool.end();}
console.log(JSON.stringify({files:files.length,rawRows:raw,uniqueRows:byId.size,duplicatesSkipped:duplicates},null,2));
