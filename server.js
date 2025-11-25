const express = require("express");
const { Client } = require("pg");
const cors = require("cors");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const client = new Client({
  user: "postgres",
  host: "localhost",
  database: "demo_db",
  password: "123",
  port: 5432,
});

client.connect();

app.get("/api/parking", async (req, res) => {
  try {
    const result = await client.query("SELECT * FROM parking");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.get("/api/payment", async (req, res) => {
  try {
    const result = await client.query(`
      SELECT 
        payment.id, 
        payment.car_id, 
        payment.payment_date,
        parking.car_brend, 
        parking.car_price_number, 
        parking.car_color 
      FROM payment
      JOIN parking ON payment.car_id = parking.id
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.post("/api/parking", async (req, res) => {
  const {
    car_brend,
    car_enter_date,
    car_leave_date,
    car_price_number,
    car_color,
  } = req.body;
  try {
    const result = await client.query(
      "INSERT INTO parking (car_brend, car_enter_date, car_leave_date, car_price_number, car_color) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [car_brend, car_enter_date, car_leave_date, car_price_number, car_color]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.post("/api/payment", async (req, res) => {
  const { car_id, payment_date } = req.body;
  try {
    const result = await client.query(
      "INSERT INTO payment (car_id, payment_date) VALUES ($1, $2) RETURNING *",
      [car_id, payment_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.put("/api/parking/:id", async (req, res) => {
  const { id } = req.params;
  const {
    car_brend,
    car_enter_date,
    car_leave_date,
    car_price_number,
    car_color,
  } = req.body;
  try {
    const result = await client.query(
      "UPDATE parking SET car_brend = $1, car_enter_date = $2, car_leave_date = $3, car_price_number = $4, car_color = $5 WHERE id = $6 RETURNING *",
      [
        car_brend,
        car_enter_date,
        car_leave_date,
        car_price_number,
        car_color,
        id,
      ]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.put("/api/payment/:id", async (req, res) => {
  const { id } = req.params;
  const { car_id, payment_date } = req.body;
  try {
    const result = await client.query(
      "UPDATE payment SET car_id = $1, payment_date = $2 WHERE id = $3 RETURNING *",
      [car_id, payment_date, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.delete("/api/parking/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await client.query(
      "DELETE FROM parking WHERE id = $1 RETURNING *",
      [id]
    );
    res.json({ message: "Deleted successfully", deletedRow: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.delete("/api/payment/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await client.query(
      "DELETE FROM payment WHERE id = $1 RETURNING *",
      [id]
    );
    res.json({ message: "Deleted successfully", deletedRow: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
