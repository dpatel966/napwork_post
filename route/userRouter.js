const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../model/user");
const logger = require("../dbconfig/WINSTON");
const Jwt = require("../dbconfig/JWTauth") 
const router = express.Router();


router.get("/list", async (req, res) => {
  try {
    const users = await User.find();
    logger.info(`GET /list - fetched ${users.length} users`);
    res.status(200).json({ success: true, users });
  } catch (err) {
    logger.error(`GET /list - error: ${err.message}`);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

router.post("/add", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      logger.warn(`POST /add - Email already registered: ${email}`);
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });

    logger.info(`POST /add - User created: ${email}`);
    res.status(201).json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    logger.error(`POST /add - error: ${err.message}`);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      logger.warn(`POST /login - User not found: ${email}`);
      return res.status(400).json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      logger.warn(`POST /login - Incorrect password: ${email}`);
      return res.status(400).json({ success: false, message: "Incorrect password" });
    }

   const userId = user.id;
        const token = Jwt.generateAccessToken(userId);
    logger.info(`POST /login - Login successful: ${email}`);
    res.status(200).json({ success: true, message: "Login successful", user: { id: user._id, name: user.name, email: user.email }, token });
  } catch (err) {
    logger.error(`POST /login - error: ${err.message}`);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

module.exports = router;
