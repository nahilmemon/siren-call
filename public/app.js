// === Global Variables === //
// Community Poem Form
const communityPoemForm = document.querySelector("#communityPoemForm");
const communityPoemInput = document.querySelector("#communityPoemInput");

// Socket
const socket = io();

// Element containing the rocks and seashells for the personal poems layer
const oceanPersonalPoemsContainer = document.querySelector("#oceanPersonalPoems");

// Personal Poem Modal Elements
const personalPoemModalDiv = document.querySelector("#personalPoemModal");
const personalPoemModal = new bootstrap.Modal(personalPoemModalDiv);
const personalPoemTitle = document.querySelector("#personalPoemTitle");
const ruminationsBody = document.querySelector("#ruminationsBody");
const reflectionsBody = document.querySelector("#reflectionsBody");
const poemCustomStyles = document.querySelector("#poemCustomStyles");
const ruminationsTabButton = document.querySelector("#ruminations-tab");

// For displaying fish cursors of all users
const oceanCreaturesContainer = document.querySelector("#oceanCreatures");
// Keeps track of each connected user's fish cursor position via their socket ID
const otherFishes = {}; 
// To keep track of the last time the user's mouse position was sent to the 
// server
let lastTimeUserSentMousePosition = 0;

// === Intro Poem Overlay: A Siren's Call Elements === //
// The poem's text contents, split into stanzas or what to show on each slide
// in the carousel when the user first enters the website
const sirenIntroSlides = [
  { type: "title", text: "A Siren’s Call" },
  { type: "stanza", text: "How does a siren call if she can’t sing?\nHow does a siren call if her voice isn’t steady? Weak? Fragile? Quiet? Soft?\nHow does a siren call if her voice can’t stand up against the cacophony of the world?" },
  { type: "stanza", text: "This call is for the bullied.\nThis call is for those deemed “weak”.\nThis call is for those who've been stepped upon.\nThis call is for those let down by everyone,\n    Especially the ones they placed their love in.\n    Especially the ones they placed their trust in.\n    Especially the ones who should have protected them." },
  { type: "stanza", text: "This call is for the misfits.\nThis call is for those who want to be brave.\nThis call is for those who want safety and refuge.\nThis call is for those who want a new home." },
  { type: "stanza", text: "This call is for you." },
  { type: "enter" }
];

// Carousel elements
const sirenIntroOverlay = document.querySelector("#sirenIntroOverlay");
const sirenIntroCenter = document.querySelector(".sirenIntroCenter");
const sirenIntroTitle = document.querySelector("#sirenIntroTitle");
const sirenIntroStanzaText = document.querySelector("#sirenIntroStanzaText");
const introPrevButton = document.querySelector("#introPrevButton");
const introNextButton = document.querySelector("#introNextButton");
const introEnterButton = document.querySelector("#introEnterButton");
// To keep track of which slide the user is currently on
let currentIntroSlideIndex = 0;
document.body.classList.add("introActive");

// Figure out the slide fade out speed from the css variable
const slideFadeTime = parseFloat(
  getComputedStyle(document.documentElement).getPropertyValue("--slide-fade-time")
);
// Show the fish cursor after the user has finished reading the entry poem and
// entered the website
const showFishCursorAfterIntroDelay = 1500;

// === Socket Events === //
// Log connection on the client side
socket.on("connect", () => {
  console.log("Connected");
});

// === On Window Load === //
window.addEventListener("load", () => {
  console.log("Client side app.js has successfully loaded!");

  // Get all the personal poems from the public/personalPoems directory
  getPersonalPoemsDataLocally();

  // Note: for testing purposes, the personal poems were saved in the public 
  // directory, but later I might store it in LowDB instead, in which case, use
  // the following function call to retrieve the personal poems
  // Get all the personal poems from the database
  // getPersonalPoemsDataFromDatabase();

  // Get all the community poems from the database
  getCommunityPoemsData();

  // Show the intro slide of the entry poem carousel
  displayIntroCarouselSlide();
});

// === Intro Overlay: A Siren's Call === //
// Show the entry poem carousel
function displayIntroCarouselSlide() {
  // First hide (fade out) the center contents of the slide where the poem text 
  // shows
  sirenIntroCenter.style.opacity = 0;

  // Set a small delay while the old slide content fades out and the new one
  // shows up
  setTimeout(() => {
    // Get the current slide type and contents
    const currentSlide = sirenIntroSlides[currentIntroSlideIndex];

    // There are 3 slide types. Hide all of them at first and only show the 
    // active one. Note: d-none is a bootstrap class.
    sirenIntroTitle.classList.add("d-none");
    sirenIntroStanzaText.classList.add("d-none");
    introEnterButton.classList.add("d-none");

    // Depending on what type of slide is active, show the poem title slide
    if (currentSlide.type === "title") {
      // Swap out the text
      sirenIntroTitle.textContent = currentSlide.text;
      // Show the slide text
      sirenIntroTitle.classList.remove("d-none");
    } 
    // Otherwise show the stanza slide (the actual poem text)
    else if (currentSlide.type === "stanza") {
      // Swap out the text
      // Split this stanza into individual lines so that the CSS can decrease 
      // line spacing between wrapped lines vs. actual lines
      sirenIntroStanzaText.innerHTML = currentSlide.text
        .split("\n")
        .map((line) => `<div class="stanzaLine">${line}</div>`)
        .join("");
      // Show the slide text
      sirenIntroStanzaText.classList.remove("d-none");
    } 
    // Otherwise show the enter button slide
    else if (currentSlide.type === "enter") {
      // Show the enter button
      introEnterButton.classList.remove("d-none");
    }

    // Disable the left arrow button if the user is on the first slide
    introPrevButton.disabled = currentIntroSlideIndex === 0;
    // Disable the right arrow button if the user is on the last slide
    introNextButton.disabled = currentIntroSlideIndex === sirenIntroSlides.length - 1;

    // Fade the slide back in now that the new content is ready
    sirenIntroCenter.style.opacity = 1;
  }, slideFadeTime);
}

// Show the previous slide of the entry poem carousel if the user clicks the < 
// button
introPrevButton.addEventListener("click", () => {
  // Only decrease the slide index if the user isn't on the first slide
  if (currentIntroSlideIndex > 0) {
    // Decrease slide index
    currentIntroSlideIndex--;
    // Show the slide
    displayIntroCarouselSlide();
  }
});

// Show the next slide of the entry poem carousel if the user clicks the > 
// button
introNextButton.addEventListener("click", () => {
  // Only increase the slide index if the user isn't on the last slide
  if (currentIntroSlideIndex < sirenIntroSlides.length - 1) {
    // Increase slide index
    currentIntroSlideIndex++;
    // Show the slide
    displayIntroCarouselSlide();
  }
});

// Hide the entry poem carousel and show the ocean if the user clicks the 
// enter button (on the last slide of the entry poem carousel)
introEnterButton.addEventListener("click", () => {
  // Show the ocean. Note: for now it's a fade out animation, but in a future
  // iteration, this will ideally show a translation animation from the dark
  // bottom of the ocean where the entry poem is to the brighter top of the
  // ocean where the seashells and other poems are
  sirenIntroOverlay.classList.add("riseUp");
  // Show the fish cursor after the ocean appears
  setTimeout(() => {
    // Hide the entry poem carousel
    document.body.classList.remove("introActive");
    sirenIntroOverlay.remove();
  }, showFishCursorAfterIntroDelay);
});

// === Mouse Movement - Live Fish === //
// Send mouse data to the server whenever the user moves their mouse
document.addEventListener("mousemove", function (event) {
  // To prevent overloading socket, only send data to the server around 30 
  // times per second
  const timeRightNow = Date.now();
  if (timeRightNow - lastTimeUserSentMousePosition < 30) {
    return;
  } else {
    // Update when was the last time data was sent to the server
    lastTimeUserSentMousePosition = timeRightNow;
  }

  // Get the user's mouse position and convert them into a percentage of the 
  // dimensions of the user's screen
  const mouseXPosPercent = (event.clientX / window.innerWidth) * 100;
  const mouseYPosPercent = (event.clientY / window.innerHeight) * 100;
  // console.log(`mouse xPos: ${mouseX}, mouse yPos: ${mouseY}`);

  // Create properly formatted mouse data object to send to the server
  const mouseObject = {
    xPos: Number(mouseXPosPercent.toFixed(2)),
    yPos: Number(mouseYPosPercent.toFixed(2))
  };

  // Send the mouse position to the server
  socket.emit("moveMouse", mouseObject);
});

// Draw a live fish where the given user's mouse is positioned
function drawFish(liveUserMouseData) {
  // Look up the existing fish cursor element for this user's socket ID
  // Note: this may return undefined for new users
  let fishImg = otherFishes[liveUserMouseData.id];

  // If a new visitor arrives, i.e. their fish doesn't exist yet, 
  // then make a new one for them
  if (!fishImg) {
    fishImg = document.createElement("img");
    fishImg.src = "assets/creatures/fishBig.png";
    fishImg.alt = "";
    fishImg.className = "otherFish";
    oceanCreaturesContainer.appendChild(fishImg);
    otherFishes[liveUserMouseData.id] = fishImg;
  }

  // Flip the fish left/right depending on swimming direction
  const prevXPos = parseFloat(fishImg.dataset.prevXPos || liveUserMouseData.xPos);
  if (liveUserMouseData.xPos < prevXPos) {
    fishImg.style.transform = "translate(-50%, -50%) scaleX(-1)";
  } else if (liveUserMouseData.xPos > prevXPos) {
    fishImg.style.transform = "translate(-50%, -50%) scaleX(1)";
  }
  fishImg.dataset.prevXPos = liveUserMouseData.xPos;

  // Move the fish to the new coordinates
  fishImg.style.left = `${liveUserMouseData.xPos}%`;
  fishImg.style.top = `${liveUserMouseData.yPos}%`;
}

// Listen to the server for another client's mouse moving
socket.on("mouseMoved", (incomingData) => {
  // console.log(incomingData);
  // Draw that user's new mouse position
  drawFish(incomingData);
});

// Whenever a user disconnects, remove their fish
socket.on("userDisconnected", function (disconnectedUserID) {
  if (otherFishes[disconnectedUserID]) {
    otherFishes[disconnectedUserID].remove();
    delete otherFishes[disconnectedUserID];
  }
});

// === My Personal Poems === //
// Get all the personal poems data from the database
async function getPersonalPoemsDataFromDatabase() {
  try {
    console.log("Attempting to get the personal poems data from the server:");
    // Fetch all the personal poems from the database
    const personalPoemsResponse = await fetch('/personalPoems');

    // Convert the response into json
    const serverData = await personalPoemsResponse.json();
    // Extract the personalPoems array from the incoming database object container
    const personalPoemsData = serverData.personalPoems; 

    console.log("All personal poems from the database have been received:");
    console.log(personalPoemsData);

    // Display the personal poems data from the database onto the page's HTML
    console.log("Displaying all the personal poems received from the database.");
    displayPersonalPoemsData(personalPoemsData);
  } catch (error) {
    console.log("Something went wrong while trying to get the personal poems data from the database:");
    console.log(`error: ${error}`);
  }
}

// Get all the personal poems data locally from the public folder
async function getPersonalPoemsDataLocally() {
  try {
    console.log("Attempting to get the personal poems data locally:");
    // First, get the list of poem filenames
    const poemNamesListResponse = await fetch("personalPoems/index.json");
    const poemFiles = await poemNamesListResponse.json();

    // Then, fetch every single poem file, but do so in parallel rather than
    // sequentially
    const personalPoemsData = await Promise.all(
      poemFiles.map(async (poemFileName) => {
        const response = await fetch(`personalPoems/${poemFileName}`);
        return response.json();
      })
    );

    console.log("Personal poems retrieved:", personalPoemsData);
    // Display each personal poem
    displayPersonalPoemsData(personalPoemsData)
  } catch (error) {
    console.error("Error loading personal poem files:", error);
  }
}

// Display each personal poem
function displayPersonalPoemsData(poemsList) {
  // Clear out anything currently inside the container to avoid duplicating a
  // rock/seashell by mistake
  oceanPersonalPoemsContainer.innerHTML = "";

  // Loop through each poem object from the personalPoems/index.json file
  poemsList.forEach((poem) => {
    // Create the outer rock container (<div class="rockPositioning"></div>)
    const rockDiv = document.createElement("div");
    rockDiv.classList.add("rockPositioning");
    rockDiv.style.left = `${poem.rock.xPos}%`;
    rockDiv.style.top = `${poem.rock.yPos}%`;
    rockDiv.style.setProperty("--rock-rotation", `${poem.rock.rotation}deg`);
    rockDiv.style.setProperty("--rock-flip", poem.rock.flip ?? 1);
    
    // Create the rock image (<img class="rockImage">)
    const rockImg = document.createElement("img");
    // Use a safe fallback source in case it couldn't find the image specified
    // in the JSON file
    rockImg.src = `assets/rocks/${poem.rock.image || "rock01.png"}`;
    rockImg.alt = ""; // No alt text since the rock is only decorative
    rockImg.classList.add("rockImage");

    // Create a clickable seashell button (using the closed seashell image 
    // initially)
    const seashellButton = document.createElement("button");
    seashellButton.type = "button";
    seashellButton.classList.add("seashellButton", "seashellClosedButton");
    seashellButton.setAttribute("aria-label", `Open seashell to read ${poem.title}`);

    // Use the values from the poem's JSON file to position and size the 
    // seashell
    seashellButton.style.setProperty("--shell-xPos", `${poem.seashellClosed.xPos}%`);
    seashellButton.style.setProperty("--shell-yPos", `${poem.seashellClosed.yPos}%`);
    seashellButton.style.setProperty("--shell-size", `${poem.seashellClosed.size}%`);
    seashellButton.style.setProperty("--shell-rotation", `${poem.seashellClosed.rotation}deg`);
    seashellButton.style.setProperty("--shell-flip", poem.seashellClosed.flip ?? 1);

    // Place the closed seashell image inside the seashell button
    const seashellImg = document.createElement("img");
    // Use a safe fallback source in case it couldn't find the image specified
    // in the JSON file
    seashellImg.src = `assets/pearl/${poem.seashellClosed.image || "seashellClosedGreen.png"}`;
    seashellImg.alt = "";
    seashellButton.appendChild(seashellImg);

    // To keep track on whether the seashell has been opened yet or not
    let isSeashellOpened = false;

    // If the user clicks on the seashell, change the image from closed to open
    // and show the poem modal
    seashellButton.addEventListener("click", () => {
      // If the seashell is closed, i.e. hasn't been opened before
      if (!isSeashellOpened) {
        // Update seashell's opening state
        isSeashellOpened = true;
        // Swap the image to the opened version 
        // Note: use a safe fallback source in case it couldn't find the image 
        // specified in the JSON file
        seashellImg.src = `assets/pearl/${poem.seashellOpened.image || "seashellOpenGreen.png"}`;
        // Use the correct clip path to modify the hitbox around the seashell
        seashellButton.classList.remove("seashellClosedButton");
        seashellButton.classList.add("seashellOpenedButton");

        // Modify the position and size of the seashell for the new opened state
        seashellButton.style.setProperty("--shell-xPos", `${poem.seashellOpened.xPos}%`);
        seashellButton.style.setProperty("--shell-yPos", `${poem.seashellOpened.yPos}%`);
        seashellButton.style.setProperty("--shell-size", `${poem.seashellOpened.size}%`);
        seashellButton.style.setProperty("--shell-rotation", `${poem.seashellOpened.rotation}deg`);
        seashellButton.style.setProperty("--shell-flip", poem.seashellOpened.flip ?? 1);

        // Wait a moment to let the user see the shell open up before 
        // displaying the poem modal
        setTimeout(() => {
          console.log(`Opening modal for: ${poem.title}`);
          openPersonalPoemModal(poem);
        }, 400);
      } 
      // Otherwise, if the seashell has been opened before
      else {
        // Open the modal immediately
        console.log(`Reopening modal for: ${poem.title}`);
        openPersonalPoemModal(poem);
      }
    });

    // Put the rock image and shell button inside the rock container, 
    // then add to the page
    rockDiv.appendChild(rockImg);
    rockDiv.appendChild(seashellButton);
    oceanPersonalPoemsContainer.appendChild(rockDiv);
  });
}

// Open a poem modal for my personal poems
function openPersonalPoemModal(poem) {
  // Rewrite the contents of the modal
  // Set the title
  personalPoemTitle.textContent = poem.title;

  // Rewrite the CSS for this poem using the custom CSS associated with the 
  // poem's JSON file. Note: Only inject HTML and CSS here because personal poem 
  // JSON files were locally and personally written by me, but definitely don't 
  // do this with community poems!
  poemCustomStyles.textContent = `${poem.ruminationsCSS || ""}\n${poem.reflectionsCSS || ""}`;

  // Fill in the ruminations and reflections tab
  // Note: this should work for both plain text and html
  ruminationsBody.innerHTML = poem.ruminationsHTML || "";
  reflectionsBody.innerHTML = poem.reflectionsHTML || "";

  // Whenever the modal opens, always open on the ruminations tab first
  const firstTab = new bootstrap.Tab(ruminationsTabButton);
  firstTab.show();

  // If the same modal is reopened, reset the scroll position back to the top
  // before reopening the modal
  const modalBody = personalPoemModalDiv.querySelector(".modal-body");
  if (modalBody) {
    modalBody.scrollTop = 0;
  }

  // Open the modal
  personalPoemModal.show();
}

// === Old Community Poems === //
// Get all the community poems data from the database
async function getCommunityPoemsData() {
  try {
    console.log("Attempting to get the community poems data from the server:");
    // Fetch all the community poems from the database
    const communityPoemsResponse = await fetch('/communityPoems');

    // Convert the response into json
    const serverData = await communityPoemsResponse.json();
    // Extract the communityPoems array from the incoming database object 
    // container
    const communityPoemsData = serverData.communityPoems; 

    console.log("All community poems from the database have been received:");
    console.log(communityPoemsData);

    // Display the community poems data from the database onto the page's HTML
    console.log("Displaying all the community poems received from the database.");
    displayCommunityPoemsData(communityPoemsData);   
  } catch (error) {
    console.log("Something went wrong while trying to get the community poems data from the database:");
    console.log(`error: ${error}`);
  }
}

// Display each community poem
function displayCommunityPoemsData(communityPoemsData) {
  // Not yet implemented
}

// === New Community Poems === //
// Note: Currently inactive and yet to be completed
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
//     // Choose random position on a scale 0 - 1, 
//     xPos: Number((Math.random() * 0.8 + 0.1).toFixed(2)),
//     yPos: Number((Math.random() * 0.8 + 0.1).toFixed(2))
//   };

//   // Send the poem submission to the server
//   socket.emit("submitNewPoem", poemObject);
// });

// Add a clickable community poem pearl into the ocean
function addCommunityPoemPearl(communityPoem) {
  // Not yet implemented
}

// Listen to the server for a new poem submitted by the community
socket.on("newPoemSubmitted", (incomingData) => {
  console.log(incomingData);

  // Add a clickable community poem pearl into the ocean
  addCommunityPoemPearl(incomingData);
});