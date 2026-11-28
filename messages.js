import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyArBdn8Yd1OZ60AgbCV83SZv3iliEnGspQ",
  authDomain: "akinwale-birthday-ratings.firebaseapp.com",
  projectId: "akinwale-birthday-ratings",
  storageBucket: "akinwale-birthday-ratings.firebasestorage.app",
  messagingSenderId: "555318297991",
  appId: "1:555318297991:web:695e5298a13e9def5b3f22"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const messageForm = document.querySelector("#messageForm");
const messageStatus = document.querySelector("#messageStatus");
const messageSubmit = document.querySelector("#messageSubmit");
const messagesList = document.querySelector("#messagesList");
const messagesDisplay = document.querySelector(".messages-display");

const MESSAGES_PER_PAGE = 6;
let approvedMessages = [];
let visibleMessages = 0;
let loadMoreButton;

function setStatus(message, type = "") {
  messageStatus.textContent = message;
  messageStatus.className = `form-hint ${type}`;
}

function createMessageCard(data) {
  const card = document.createElement("article");
  card.className = "message-card";

  const name = document.createElement("span");
  name.className = "message-card-name";
  name.textContent = data.name || "A well-wisher";

  const message = document.createElement("p");
  message.className = "message-card-text";
  message.textContent = data.message || "";

  card.append(name, message);
  return card;
}

function renderNextMessages() {
  const nextBatch = approvedMessages.slice(
    visibleMessages,
    visibleMessages + MESSAGES_PER_PAGE
  );

  nextBatch.forEach(item => {
    messagesList.appendChild(createMessageCard(item));
  });

  visibleMessages += nextBatch.length;

  if (loadMoreButton) {
    const remaining = approvedMessages.length - visibleMessages;
    loadMoreButton.hidden = remaining <= 0;
    loadMoreButton.textContent = remaining > 0
      ? `Load more messages (${remaining} remaining)`
      : "All messages loaded";
  }
}

async function loadMessages() {
  try {
    const approvedMessagesQuery = query(
      collection(db, "reviews"),
      where("approved", "==", true)
    );

    const snapshot = await getDocs(approvedMessagesQuery);
    approvedMessages = snapshot.docs.map(doc => doc.data());

    // Show the newest approved messages first.
    approvedMessages.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() ?? 0;
      const bTime = b.createdAt?.toMillis?.() ?? 0;
      return bTime - aTime;
    });

    messagesList.replaceChildren();
    visibleMessages = 0;

    if (!approvedMessages.length) {
      const empty = document.createElement("p");
      empty.className = "messages-empty";
      empty.textContent = "No messages have been published yet. Be the first to leave one.";
      messagesList.appendChild(empty);
      if (loadMoreButton) loadMoreButton.hidden = true;
      return;
    }

    renderNextMessages();
  } catch (error) {
    console.error("Could not load approved birthday messages:", error);
    messagesList.innerHTML = '<p class="messages-empty">Messages are temporarily unavailable. Please try again later.</p>';
    if (loadMoreButton) loadMoreButton.hidden = true;
  }
}

// Create the Load More button without requiring changes to index.html.
if (messagesDisplay && messagesList) {
  loadMoreButton = document.createElement("button");
  loadMoreButton.type = "button";
  loadMoreButton.className = "button button-gold";
  loadMoreButton.textContent = "Load more messages";
  loadMoreButton.style.marginTop = "18px";
  loadMoreButton.hidden = true;
  loadMoreButton.addEventListener("click", renderNextMessages);
  messagesDisplay.appendChild(loadMoreButton);
}

messageForm?.addEventListener("submit", async event => {
  event.preventDefault();

  const name = messageForm.querySelector("#guestName").value.trim();
  const message = messageForm.querySelector("#wishMessage").value.trim();

  if (!name || !message) {
    setStatus("Please enter your name and birthday message.", "error");
    return;
  }

  if (name.length > 40 || message.length > 500) {
    setStatus("Your name must be 40 characters or fewer and your message 500 or fewer.", "error");
    return;
  }

  messageSubmit.disabled = true;
  messageSubmit.textContent = "Submitting...";
  setStatus("Sending your message...");

  try {
    await addDoc(collection(db, "reviews"), {
      name,
      message,
      createdAt: serverTimestamp(),
      approved: false
    });

    messageForm.reset();
    setStatus("Thank you! Your message has been received and will appear after approval.", "success");
  } catch (error) {
    console.error("Could not submit birthday message:", error);
    setStatus("Sorry, your message could not be submitted. Please try again.", "error");
  } finally {
    messageSubmit.disabled = false;
    messageSubmit.innerHTML = 'Submit message <span>↗</span>';
  }
});

loadMessages();
