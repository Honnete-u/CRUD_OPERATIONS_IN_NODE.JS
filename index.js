const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());


// Database Connection

const db = mysql.createConnection({
  host: "localhost",
  user: "root",      
  password: "",        
  database: "l5_sod_intango_iap"
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err);
  } else {
    console.log("Connected to MySQL database");
  }
});
//GET 
app.get("/students", (req, res) => {
  const sql = "SELECT * FROM students";

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Error fetching students",
        error: err
      });
    }

    res.json(result);
  });
});

//POST
app.post("/students", (req, res) => {
  const { full_name, age, nid, class_id } = req.body;


  if (!full_name || !class_id) {
    return res.status(400).json({
      message: "full_name and class_id are required"
    });
  }

  const sql = `
    INSERT INTO students (full_name, age, nid, class_id)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [full_name, age, nid, class_id], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Error inserting student",
        error: err
      });
    }

    res.json({
      message: "Student added successfully",
      studentId: result.insertId
    });
  });
});



const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});