import test from "node:test"; import assert from "node:assert/strict"; import { dedupeKey, normalize } from "../scripts/common"; import { parseCsv } from "../scripts/csv";
test("normalize collapses whitespace",()=>assert.equal(normalize("  ООО   Тест  "),"ООО Тест"));
test("dedupe key is case-insensitive",()=>assert.equal(dedupeKey({name:"ООО Тест",city:"Москва",address:"ул. Мира, 1"}),dedupeKey({name:"ооо тест",city:"МОСКВА",address:"  ул. Мира, 1  "})));
test("CSV parser handles quoted comma",()=>assert.deepEqual(parseCsv('id,address\nc_1,"ул. Мира, д. 1"\n'),[["id","address"],["c_1","ул. Мира, д. 1"]]));
