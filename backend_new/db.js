import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

export const db = await mysql.createPool({
  host:            process.env.DB_HOST     || "localhost",
  user:            process.env.DB_USER     || "root",
  password:        process.env.DB_PASSWORD || "",
  database:        process.env.DB_NAME     || "hygienemap",
  connectionLimit: 10,
  waitForConnections: true,
});

console.log("✅ Connexion MySQL établie →", process.env.DB_NAME || "hygienemap");
