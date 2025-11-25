const express = require("express");
const server = express();
const connectDB = require("./dbconfig/db")
const  Jwt =  require("./dbconfig/JWTauth")


connectDB()
server.use(express.urlencoded({ extended: true }));
server.use(express.json());

server.get("/", (req, res) => {
  res.send("Server is running!");
});

server.use("/api", async (req, res, next) => {
    const result = await Jwt.authenticateToken(req)
    if (result.status)
        next()
    else
        res.json({result})

});

  server.use("/auth/user",require("./route/userRouter"))
  server.use("/api/user",require("./route/userRouter"))
  server.use("/api/post",require("./route/postRouter"))


const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
