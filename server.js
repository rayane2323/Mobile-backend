const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// const db = mysql.createConnection({
//   host: "localhost",
//   user: "root",
//   password: "",
//   database: "lost_found_db",
// });
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err);
  } else {
    console.log("Connected to MySQL database");
  }
});

app.get("/", (req, res) => {
  res.send("Backend is working");
});

app.get("/items", (req, res) => {
  const status = req.query.status;

  let sql = "SELECT * FROM items";
  let params = [];

  if (status) {
    sql += " WHERE status = ?";
    params.push(status);
  }

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

app.post("/items", (req, res) => {
  const { title, description, location, status, image_url } = req.body;

  const sql =
    "INSERT INTO items (title, description, location, status, image_url) VALUES (?, ?, ?, ?, ?)";

  db.query(
    sql,
    [title, description, location, status, image_url],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Insert failed" });
      }
      res.json({ message: "Item added successfully" });
    }
  );
});

app.delete("/items/:id", (req, res) => {
  const itemId = req.params.id;

  const sql = "DELETE FROM items WHERE id = ?";

  db.query(sql, [itemId], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Delete failed" });
    }

    res.json({ message: "Item deleted successfully" });
  });
});

// app.listen(3000, () => {
//   console.log("Server running on http://localhost:3000");
// });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});