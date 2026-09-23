const express = require("express"); //load express package that we installed
require("dotenv").config({ path: __dirname + "/.env" });

const path = require("path");

const bcrypt = require("bcrypt");

const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

function authenticateToken(req,res,next){
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access denied. Token missing."
        });
    }
    jwt.verify(token, JWT_SECRET, (err, user) => {

        if (err) {
            return res.status(403).json({
                message: "Invalid or expired token"
            });
        }

        req.user = user;

        next();
    });
}



const mysql = require("mysql2");
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});


db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err);
        return;
    }

    console.log("MySQL connected!");
});




const app = express(); //express application

const PORT = process.env.PORT;

app.use(express.json());  //middleware convert json to js object so that express can understand

app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/",(req,res) => {
    res.send("Welcome to Ecolens Backend"); //Send this text back to whoever requested the page.
})

app.get("/api/emissions", authenticateToken, (req,res) => {
    const userId = req.user.userId;
    const sql = `select * from emissions where user_id = ?`;     

    db.query(sql, [userId],(err, results) => {

        if (err) {
            console.log("Error fetching emissions:", err);

            return res.status(500).json({
                message: "Failed to fetch emissions"
            });
        }
        res.json(results);
    });

})

app.post("/api/travel",authenticateToken,(req,res) => {
    const {emission} = req.body;  //It's basically shorthand for: const emission = req.body.emission;
    const userId = req.user.userId;

    const sql = `INSERT INTO emissions (user_id,category,emission)
    values (?,?,?)`


    console.log("User ID:", userId);
    console.log("Emission:", emission);
    db.query(sql, [userId,"travel", emission], (err, result) => {

        if (err) {
            console.log("MYSQL ERROR:", err.sqlMessage);
            console.log("MYSQL ERROR CODE:", err.code);
            console.log("Error inserting travel data:", err);
            return res.status(500).json({
                message: "Failed to save travel data"
            });
        }

        console.log("Travel data saved to MySQL!");

        res.json({
            message: "Travel data received"
        });
    });
})

app.post("/api/electricity", authenticateToken,(req, res) => {
    const {emission} = req.body
    const userId = req.user.userId

    const sql = `INSERT INTO emissions (user_id,category, emission)
    VALUES (?, ?, ?)`

    db.query(sql,[userId,"electricity",emission],(err,result) => {
        if (err) {
            console.log("Error inserting electricity data:", err);

            return res.status(500).json({
                message: "Failed to save electricity data"
            });
        }
        console.log("Electricity data saved to MySQL");

        res.json({
            message: "Electricity data saved successfully"
        });
    });
});


app.post("/api/food", authenticateToken,(req, res) => {
    const {emission } = req.body;
    const userId = req.user.userId;

    const sql = `
        INSERT INTO emissions (user_id,category, emission)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [userId,"food", emission], (err, result) => {

        if (err) {
            console.log("Error inserting food data:", err);

            return res.status(500).json({
                message: "Failed to save food data"
            });
        }

        console.log("Food data saved to MySQL!");

        res.json({
            message: "food data received"
        });
    });

});



app.post("/api/shopping", authenticateToken,(req, res) => {

    const {type, emission } = req.body;
    const userId = req.user.userId;

    const sql = `
        INSERT INTO emissions (user_id,category, emission)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [userId,type, emission], (err, result) => {
        if (err) {
            console.log("Error inserting shopping data:", err);

            return res.status(500).json({
                message: "Failed to save shopping data"
            });
        }

        console.log("Shopping data saved to MySQL!");

        res.json({
            message: "Shopping data received"
        });
    });
});

app.post("/api/signup",async (req,res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }
    if (password.length < 6) {
        return res.status(400).json({
            message: "Password must be at least 6 characters"
        });
    }

    let hashedPassword;

    try {
        hashedPassword = await bcrypt.hash(password, 10);
    } catch (error) {
        console.log("Error hashing password:", error);

        return res.status(500).json({
            message: "Failed to create account"
        });
    }

    const sql = `
        INSERT INTO users (name, email, password)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [name, email, hashedPassword], (err, result) => {

        if (err) {

            console.log("Error creating user:", err);
        
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Email already registered"
                });
            }
        
            return res.status(500).json({
                message: "Failed to create account"
            });
        }

        console.log("User created!");
        res.status(201).json({
            message: "Account created successfully"
        });
    });
});

app.post("/api/login",(req,res) => {
    const {email,password} = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    const sql = `select * from users where email = ?`;

    db.query(sql,[email], async (err,results) => {
        if (err) {
            console.log("Error during login:", err);

            return res.status(500).json({
                message: "Login failed"
            });
        }
        if (results.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        const user = results[0];
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password

        );
        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        console.log("Login successful!");

        const token = jwt.sign(
            { userId: results[0].id },
            JWT_SECRET,
            { expiresIn: "1h" }
        );
        
        res.json({
            message: "Login successful",
            token: token
        });

    })
})
app.get("/api/emissions",authenticateToken,(req,res) => {
    const userId = req.user.userId;
    const sql = `SELECT category,emission from emissions where user_id = ?`

    db.query(sql,[userId],(err,results)=>{
        if (err) {
            return res.status(500).json({
                message: "Failed to retrieve emissions"
            });
        }
        res.json(results);
    })
})


app.listen(PORT,() => { //Start the server and listen for incoming requests on port 3000.
    console.log(`Ecolens server running on port ${PORT}`);
})