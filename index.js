const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bycrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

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

app.get("/students/:id", (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT 
      students.id,
      students.full_name,
      students.age,
      classes.class_name FROM students INNER JOIN classes ON students.class_id = classes.class_id WHERE students.id = ?
  `;

 db.query(sql, [id], (err, result) => {
    if (err) {
       res.status(500).json({
        message: "Error fetching students",
        error: err
      });
    }

    res.json(result);
  })
});

app.post('/class', (req, res) => {
    let sql = `INSERT INTO classes (class_name) VALUES (?)`;
    let class_name = req.body.class_name;

    db.query(sql, (class_name), (err, result) => {
        if(err){
            console.log('failed to fetch')
            res.status(500).json({error: 'error in create classes'})
        }else{
            res.status(201).json(result)
        }
    })
})

// PUT - Update student
app.put('/students/:id', (req, res) => {
  const std_id = req.params.id;
  const { full_name, age, nid, class_id } = req.body;

  const sql1 = "SELECT * FROM students WHERE id = ?";

  db.query(sql1, [std_id], (err, results) => {
    if (err) {
      console.log("fail", err);
      return res.status(500).json({ error: "Failed to get student" });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "ID NOT FOUND!" });
    }

    const sql2 = `
      UPDATE students
      SET full_name = ?, age = ?, nid = ?, class_id = ?
      WHERE id = ?
    `;

    db.query(
      sql2,
      [full_name, age, nid, class_id, std_id],
      (err, result) => {
        if (err) {
          console.log("fail", err);
          return res.status(500).json({ error: "Failed to update" });
        }

        res.status(200).json({
          message: "Student updated successfully"
        });
      }
    );
  });
});

app.delete('/students/:id', (req , res) => {
    const { id } = req.params;

  const sql = "DELETE FROM students WHERE id = ?";
    db.query(sql, [id], (err, result) => {
    if (err) {
      console.log("fail", err);
      return res.status(500).json({
        error: "Failed to delete student"
      });
    }

    // Check if student existed
    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.json({
      message: "Student deleted successfully"
    });
  });
});

//DELETE API

app.delete('/students/:id', (req , res) => {
    const { id } = req.params;

  const sql = "DELETE FROM students WHERE id = ?";
    db.query(sql, [id], (err, result) => {
    if (err) {
      console.log("fail", err);
      return res.status(500).json({
        error: "Failed to delete student"
      });
    }

    // Check if student existed
    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.status(200).json({
      message: "Student deleted successfully"
    });
  });
});



// Endpoint for register

app.post('/register', async(req, res) => {
  let {email, password,role} = req.body;
  let hashedPassword = await bycrypt.hash(password, 10);
  let sql = `INSERT INTO users (email, password, role) VALUES (?, ?, ?)`;

  db.query(sql, [email, hashedPassword, role], (err, result) => {
    if(err){
      console.log('failed to fetch', err)
      res.status(500).json({error: 'error in register'})
    }else{
      res.status(201).json({message: 'User registered successfully'})
    }
}) 
});

//endpoint for login

app.post('/login', (req, res) => {
  let {email, password} = req.body;
  let sql = `SELECT * FROM users WHERE email = ?`;
  db.query(sql, [email], async (err, results) => {
    if(err){
      console.log('failed to fetch', err)
      res.status(500).json({error: "login failed"})
    }else if(results.length === 0){
      res.status(400).json({message: "invalid email or password"})
    }else {
      let userdata = results[0];
      let ismatch = await bycrypt.compare(password, userdata.password);
      if(!ismatch) {
        res.status(400).json({message: "invalid email or password"})
      }
      let token = jwt.sign({ id: userdata.id, role: userdata.role }, "secretkey", { expiresIn: '1day'});
      res.status(200).json({message: "login successful", token:token})
    }
  });
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
})