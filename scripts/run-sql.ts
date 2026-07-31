import fs from "node:fs/promises"; import { pool } from "../lib/db";
const file=process.argv[2]; if(!file) throw new Error("Usage: tsx scripts/run-sql.ts <file.sql>");
const sql=await fs.readFile(file,"utf8"); const result=await pool.query(sql);
if(Array.isArray(result)){for(const r of result) if(r.rows.length) console.table(r.rows)} else if(result.rows.length) console.table(result.rows);
await pool.end();
