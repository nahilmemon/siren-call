// === Global Variables === //
// Community Poem Form
const communityPoemForm = document.querySelector("#communityPoemForm");
const communityPoemInput = document.querySelector("#communityPoemInput");
// Socket
let socket = io();

// === Socket Events === //
// Log connection on the client side
socket.on("connect", () => {
  console.log("Connected");
});

// === On Window Load === //
window.addEventListener("load", () => {
  console.log("Client side app.js has successfully loaded!");

  // Get all the personal poems from the database
  getPersonalPoemsData();

  // Get all the community poems from the database
  getCommunityPoemsData();
});

// === Mouse Movement - Live Fish === //
// Send mouse data to the server whenever the user moves their mouse
document.addEventListener("mousemove", function (event) {
  // Get the user's mouse position
  const mouseX = event.clientX;
  const mouseY = event.clientY;
  // console.log(`mouse xPos: ${mouseX}, mouse yPos: ${mouseY}`);

  // Create properly formatted mouse data object to send to server
  let mouseObject = {
    x: mouseX,
    y: mouseY
  };

  // Send the mouse position to the server
  socket.emit("moveMouse", mouseObject);
});

// Draw a live fish where the given user's mouse is positioned
function drawFish(liveUserMouseData) {
  // idk yet... @_@
}

// Listen to the server for another client's mouse moving
socket.on("mouseMoved", (incomingData) => {
  // console.log(incomingData);
  // Draw that user's new mouse position
  drawFish(incomingData);
});

// === My Personal Poems === //
// Get all the personal poems data from the database
async function getPersonalPoemsData() {
  try {
    console.log("Attempting to get the personal poems data from the server:");
    // Fetch all the personal poems from the database
    let personalPoemsResponse = await fetch('/personalPoems');

    // Convert the response into json
    let serverData = await personalPoemsResponse.json();
    // Extract the personalPoems array from the incoming database object container
    let personalPoemsData = serverData.personalPoems; 

    console.log("All personal poems from the database have been received:");
    console.log(personalPoemsData);

    // Display the personal poems data from the database onto the page's HTML
    console.log("Displaying all the personal poems received from the database.");
    displayPersonalPoemsData();
    
  } catch (error) {
    console.log("Something went wrong while trying to get the personal poems data from the database:");
    console.log(`error: ${error}`);
  }
}

// Display each personal poem
function displayPersonalPoemsData() {
  
}

// === Old Community Poems === //
// Get all the personal poems data from the database
async function getCommunityPoemsData() {
  try {
    console.log("Attempting to get the community poems data from the server:");
    // Fetch all the community poems from the database
    let communityPoemsResponse = await fetch('/communityPoems');

    // Convert the response into json
    let serverData = await communityPoemsResponse.json();
    // Extract the communityPoems array from the incoming database object container
    let communityPoemsData = serverData.communityPoems; 

    console.log("All community poems from the database have been received:");
    console.log(communityPoemsData);

    // Display the community poems data from the database onto the page's HTML
    console.log("Displaying all the community poems received from the database.");
    displayCommunityPoemsData();
    
  } catch (error) {
    console.log("Something went wrong while trying to get the community poems data from the database:");
    console.log(`error: ${error}`);
  }
}

// Display each community poem
function displayCommunityPoemsData() {

}

// === New Community Poems === //
// Send poem data to the server whenever a visitor submits a poem to the ocean
// communityPoemForm.addEventListener("submit", function (event) {
//   // Prevent page from refreshing
//   event.preventDefault();
//   // Retrieve text from community poem input text field
//   let newCommunityPoem = communityPoemInput.value.trim();
//   console.log(newCommunityPoem);

//   // If the text input is empty, then abort mission immediately
//   if (!newCommunityPoem) {
//     return;
//   }

//   // Clear the input text field
//   communityPoemInput.value = "";

//   // Create properly formatted poem data object to send to server
//   let poemObject = {
//     textContents: newCommunityPoem,
//     // Choose positions on a scale 0 - 1, 
//     xPos: Number((Math.random() * 0.8 + 0.1).toFixed(2)),
//     yPos: Number((Math.random() * 0.8 + 0.1).toFixed(2))
//   };

//   // Send the mouse position to the server
//   socket.emit("submitNewPoem", poemObject);
// });

// Add a clickable community poem pearl into the ocean
function addCommunityPoemPearl(communityPoem) {
  // idk yet... @_@
}

// Listen to the server for a new poem submitted by the community
socket.on("newPoemSubmitted", (incomingData) => {
  console.log(incomingData);

  // Add a clickable community poem pearl into the ocean
  addCommunityPoemPearl(incomingData);
});