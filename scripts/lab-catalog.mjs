import { createConnection } from "mysql2/promise";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
if (process.env.NC_LAB !== "1" || process.env.NODE_ENV === "production")
  throw Error("Isolated laboratory only");
if (!process.env.NC_LAB_PASSWORD || process.env.NC_LAB_PASSWORD.length < 16)
  throw Error("Explicit database password required");
const source = readFileSync("app/catalog/demo.server.ts", "utf8");
const { manifest } = await import(
  "data:text/javascript;base64," +
    Buffer.from(stripTypeScriptTypes(source)).toString("base64")
);
const { categories, products } = manifest(true);
const db = await createConnection({
  host: "127.0.0.1",
  port: 3348,
  user: "nc_lab",
  password: process.env.NC_LAB_PASSWORD,
  database: "nc_lab",
});
try {
  const [checks] = await db.execute("SELECT COUNT(*) AS n FROM product");
  if (checks[0].n !== 0) throw Error("Expected empty local product table");
  await db.beginTransaction();
  const [history] = await db.query(
    "SELECT version FROM flyway_schema_history WHERE success=1",
  );
  if (history.length !== 4) throw Error("Expected Flyway V4");
  for (const group of categories)
    await db.execute(
      "INSERT INTO category(id,name,description,created_at,updated_at) VALUES(?,?,?,UTC_TIMESTAMP(),UTC_TIMESTAMP())",
      [group.id, group.name, group.name],
    );
  for (const item of products) {
    await db.execute(
      "INSERT INTO product(id,name,description,stock,price,currency,is_available,category_id,sku,slug,version,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,0,UTC_TIMESTAMP(),UTC_TIMESTAMP())",
      [
        item.id,
        item.name,
        item.description,
        item.stock,
        item.price,
        item.currency,
        item.isAvailable,
        item.category.id,
        item.sku,
        item.slug,
      ],
    );
  }
  await db.execute(
    "INSERT INTO coupon(code,discount_type,discount_value,expiry_date,min_order_value,max_usage,used_count,version,created_at,updated_at) VALUES('LAB10','PERCENTAGE',10,DATE_ADD(CURRENT_DATE,INTERVAL 30 DAY),0,100,0,0,UTC_TIMESTAMP(),UTC_TIMESTAMP())",
  );
  await db.commit();
  console.log(categories.length, products.length);
} finally {
  await db.end();
}
