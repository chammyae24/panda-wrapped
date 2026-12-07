// Usage: node scripts/make-demo-data.ts <raw order_history response> <out.json>
// Sanitizes a raw response (strips PII) into WrappedData for local preview.
import { readFileSync, writeFileSync } from "node:fs";
import { sanitizePage } from "../packages/core/src/sanitize.ts";

const [, , input, output] = process.argv;
if (!input || !output) throw new Error("usage: make-demo-data <in> <out>");
const text = readFileSync(input, "utf8");
const { orders, totalCount } = sanitizePage(JSON.parse(text.slice(text.indexOf("{"))));
writeFileSync(
  output,
  JSON.stringify({ schemaVersion: 1, fetchedAt: new Date().toISOString(), country: "mm", currency: "MMK", orders }, null, 2),
);
console.log(`wrote ${orders.length} orders (api total_count=${totalCount}) -> ${output}`);
