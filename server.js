// Importation des modules essentiels
const express = require("express");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");

// Création de l'application express
const app = express();
const PORT = process.env.PORT || 3000;

// Création du serveur HTTP 
const server = http.createServer(app);

// Socket.io pour la communication temps réel
const io = new Server(server);

// Tableau des utilisateurs connectés
// Structure : { username, id (socketId) }
let users = [];

// Déclaration du dossier de fichiers statiques
app.use(express.static(path.join(__dirname, "public")));

// SOCKET.IO 
io.on("connection", (socket) => {
  // Lorsqu’un utilisateur rejoint la conversation
  socket.on("user joined", (username) => {
    // Ajout du nouvel utilisateur à la liste
    users.push({ username, id: socket.id });

    // Mise à jour de tous les clients
    io.emit("users list", users);

    // Message système global
    io.emit("server message", `${username} est en ligne.`);
  });

  // Message normal envoyé à tout le monde
  socket.on("chat message", (data) => {
    io.emit("chat message", data);
  });

  // Signalement : utilisateur en train d'écrire
  socket.on("typing", (username) => {
    socket.broadcast.emit("typing", username);
  });

  // Message privé
  socket.on("private message", ({ to, from, message }) => {
    socket.to(to).emit("private message", { from, message });
  });

  socket.on("private message", (data) => {

  const to = data.to;         
  const from = data.from;      
  const message = data.message; 

  socket.to(to).emit("private message", {
    from: from,
    message: message
  });
});

  // Lorsque l’utilisateur quitte la discussion
  socket.on("disconnect", () => {
    users = users.filter((u) => u.id !== socket.id);

    io.emit("users list", users);
    io.emit("server message", `Un utilisateur a quitté le salon.`);
  });
});

// Lancement du serveur
server.listen(PORT, () => {
  console.log(`Serveur Chat Roulette lancé sur le port ${PORT}`);
});
