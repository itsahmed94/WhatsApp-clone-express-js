const path = require("path");
const express = require("express");
const cors = require("cors");
const { MongooseConnect } = require("./models/Mongoose");
const app = express();
const http = require("http");
const bodyparser = require("body-parser");
const { readMessage } = require("./controllers/chatroom");
const {
  getMessagesByUser,
  getChatRoomsByUser,
} = require("./controllers/chatroom");
const server = http.createServer(app);

// const msg = require('./models/message')
require("dotenv").config(); //config env
app.use(express.json()); // json parser
app.use(bodyparser.json());

// const corsOptions ={
//   origin:'*',
//   credentials:true,            //access-control-allow-credentials:true
//   optionSuccessStatus:200,
// }

// app.use(cors(corsOptions))
app.use(function (req, res, next) {
  res.header("Access-Control-Allow-Methods", "DELETE,PUT,POST,GET,PATCH"); // update to match the domain you will make the request from
  res.header("Access-Control-Allow-Origin", "*"); // update to match the domain you will make the request from
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization , Options"
    // '*'
  );
  next();
});

//setting view engine 'ejs'
app.set("view engine", "ejs");

//set static folder
// app.use(express.static(path.join(__dirname, "public")));
app.use("/public", express.static("public"));
app.use("/views", express.static("views"));
app.use("/uploads", express.static("uploads"));

//using route
app.use("/", require("./Routes/route"));
// app.use('bcryptjs',require('./controllers/user'))
const io = require("socket.io")(server, {
  // cors: {
  //   origin: 'https://mobile-social-app.herokuapp.com/',
  //   // origin: "http://localhost:3000",
  //   methods: ["GET", "POST", "PUT", "PATCH"],
  // },
});

app.use((error, req, res, next) => {
  res.status(200).json({ error, success: false, message: error.message });
});

global.socket = io;
//socket connection
io.on("connection", (socket) => {
  // global.socket = socket;
  console.log("a user connected", socket.id);
  socket.emit(`message`, { data: "hi" });

  socket.on("online", (user) => {
    console.log("online", user);
  });

  socket.on("chatRoom", async (data) => {
    let { user } = data;
    console.log("first Socket");
    const chats = await getChatRoomsByUser(user);
    io.emit(`chatRoom/${user._id}`, { data: chats });
  });

  socket.on("getMessages", async (data) => {
    let mydata = data;
    console.log("third socket", data);
    const messages = await getMessagesByUser(mydata.chatroomId);
    io.emit(`getMessages/${mydata.user._id}`, { data: messages });
  });
  socket.on("readMessage", async (data) => {
    console.log("second socket", data);
    const readCount = await readMessage(data);
    console.log(readCount, "ha bhai");
    io.emit(`readMessage/${data.userId}`, { data: readCount });
  });
  // io.emit('welcome','hello this is socket server!')

  socket.on("chat message", (msg) => {
    console.log("message: " + msg);
    io.emit("chat message", msg);
  });
  socket.on("notifications", async (data) => {
    let { user } = data;
    const notification = await getNotification(user);
    io.emit(`getNotification/${user._id}`, { data: notification });
  });
  socket.on("disconnect", () => {
    console.log("user disconnected");
  });
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  MongooseConnect();
  console.log(`Example app listening at http://localhost:${port}`);
});
// Handle unhandled promise rejections
process.on("unhandledRejection", (err, promise) => {
  console.log(`Error: ${err.message}`);
  server.close((_) => process.exit(1));
});
