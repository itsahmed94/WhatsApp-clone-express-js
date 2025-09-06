const socket = io();

var form = document.getElementById("form");
var input = document.getElementById("input");
const userID = "6219e0498e5cfc25d5605826";
socket.emit("online", { userID });

form.addEventListener("submit", function (e) {
  e.preventDefault();
  if (input.value) {
    socket.emit("chat message", input.value);
    input.value = "";
  }
});

socket.on(`${userID}/message`, function ({ message }) {
  var item = document.createElement("li");
  item.textContent = message;
  messages.appendChild(item);
  window.scrollTo(0, document.body.scrollHeight);
});

socket.on(`message/${userID}`, function ({ message }) {
  console.log("message", message);
});
socket.on(`message`, function (data) {
  console.log("data", data);
});


socket.on(`comment/621ca2a361c9c37fe6b4de61`, function (data) {
  console.log("data", data);
});
