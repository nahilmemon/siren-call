// === Import Modules === //
import express from "express";
import {Server} from "socket.io";
import {createServer} from "node:http";
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';

// === Server and Socket Setup === //
// Create an Express app
const app = express();
// Wrap this Express app in an HTTP server
const server = createServer(app);
// Make sure the HTTP server also supports Socket.io
const io = new Server(server);

// Setup port so that it tries the environment's port first during deployment
// Otherwise default to localhost:3000
const PORT = process.env.PORT || 3000;

// === LowDB Database Setup === //
// Default structure if db.json doesn't exist yet
const poemData = { 
  personalPoems: [], 
  communityPoems: [] 
};
const adapter = new JSONFile('db.json');
const db = new Low(adapter, poemData);
// Load existing data from db.json right when the server starts
await db.read();

// === Middleware === //
// Add json parse middleware so the server can properly parse json data
app.use(express.json());
// Serve static front-end files from the public folder
app.use("/", express.static("public"));

// === Start Server === //
// Start the server, listening in at desired port for incoming connections
server.listen(PORT, ()=> {
  console.log(`** Running at localhost: ${PORT}`);
});

// === HTTP Routes (for loading data from lowDB database === //
// Display personal poetry data from the database onto the server
app.get("/personalPoems", async (request, response) => {
  // Read all the poemData from the database
  await db.read();
  // Save the personal poetry data received from the database to an object
  let receivedPersonalPoemsData = {personalPoems : db.data.personalPoems};
  // Send the personal poetry data received from the database to the client
  response.json(receivedPersonalPoemsData);
});

// Display community poetry data from the database onto the server
app.get("/communityPoems", async (request, response) => {
  // Read all the poemData from the database
  await db.read();
  // Save the community poetry data received from the database to an object
  let receivedCommunityPoemsArray = db.data.communityPoems;
  
  // Get rid of any poems that are too old (7 days)
  // Calculate the purge limit in ms
  const purgeLimit = 7 * 24 * 60 * 60 * 1000;
  // Current time
  const currentTimestamp = Date.now();
  // Length of communityPoems array before purging it
  const originalCommunityPoemsLength = receivedCommunityPoemsArray.length;
  // Purge the communityPoems array
  const purgedCommunityPoemsArray = receivedCommunityPoemsArray.filter(
    (currentPoem) => currentTimestamp - currentPoem.time < purgeLimit
  );
  // If at least one poem was removed, i.e. if the length of the aray has 
  // decreased, then update the database with the shorter array
  if (purgedCommunityPoemsArray.length !== originalCommunityPoemsLength) {
    db.data.communityPoems = purgedCommunityPoemsArray;
    await db.write();
  }

  // Wrap the filtered array in the object format your client expects
  const updatedCommunityPoemsData = { 
    communityPoems: purgedCommunityPoemsArray 
  };  
  // Send the community poetry data received from the database to the client
  response.json(updatedCommunityPoemsData);
});

// === Socket Events (for live interactions) === //
// Handle devices connecting to socket
io.on("connection", (socket) => {
  console.log(`A new client has connected at ID: ${socket.id}`);

  // Listen for when a client moves their mouse
  socket.on("moveMouse", (incomingMouseData) => {
    // Broadcast this new mouse position to every client, excluding the original
    // sender, along with the sender's socket ID, in order to keep track of
    // who's mouse was moved
    socket.broadcast.emit("mouseMoved", {
      id: socket.id,
      xPos: incomingMouseData.xPos,
      yPos: incomingMouseData.yPos
    });
  });

  // Listen for when a user submits a new poem 
  socket.on("submitNewPoem", async (incomingPoemData) => {
    // Create a unique id for the thought object
    incomingPoemData.id = crypto.randomUUID();
    // Add a timestamp
    incomingPoemData.time = Date.now();
    // Save permanently to LowDB
    db.data.communityPoems.push(incomingPoemData);
    await db.write();
    // Broadcast this new poem data to every client, including the original 
    // sender, so that they all see the update immediately
    io.emit("newPoemSubmitted", incomingPoemData);
  });

  // Listen for when a client disconnects from the server
  socket.on("disconnect", () => {
    console.log(`A client disconnected at ID: ${socket.id}`);
    // Let all the cients know that this particular user left
    // (so that their mouse/fish can be removed)
    io.emit("userDisconnected", socket.id);
  });
});