// server.js
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const app = express();
app.use(express.json());

// Hardcoded username and password
const USERNAME = "admin";
const PASSWORD = "12345";

// MongoDB connect
mongoose.connect("mongodb://127.0.0.1:27017/cookieApp")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

// Setup session middleware (cookie + MongoDB store)
app.use(
  session({
    secret: "mysecretkey",        // khóa bí mật
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: "mongodb://127.0.0.1:27017/cookieApp" }),
    cookie: {
      httpOnly: true,             // ngăn JS client đọc cookie
      secure: false,              // để false nếu chạy localhost (http)
      maxAge: 1000 * 60 * 60      // cookie tồn tại 1h
    }
  })
);

// Login route
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === USERNAME && password === PASSWORD) {
    // Lưu thông tin vào session
    req.session.user = { username };
    return res.json({ message: "Login successful ✅", user: username });
  } else {
    return res.status(401).json({ message: "Invalid credentials ❌" });
  }
});

// Protected route
app.get("/profile", (req, res) => {
  if (req.session.user) {
    return res.json({ message: "Welcome back!", user: req.session.user });
  } else {
    return res.status(401).json({ message: "Unauthorized ❌" });
  }
});

// Logout route
app.post("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ message: "Logout failed" });
    res.clearCookie("connect.sid"); // xóa cookie session
    return res.json({ message: "Logged out ✅" });
  });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
