import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  limit,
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

async function loadMessages() {
  try {
    const approvedMessagesQuery = query(
      collection(db, "reviews"),
      where("approved", "==", true),
      limit(100)
    );
    const snapshot = await getDocs(approvedMessagesQuery);
    const messages = snapshot.docs.map(doc => doc.data());

    messages.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() ?? 0;
      const bTime = b.createdAt?.toMillis?.() ?? 0;
      return bTime - aTime;
    });

    messagesList.replaceChildren();
    if (!messages.length) {
      const empty = document.createElement("p");
      empty.className = "messages-empty";
      empty.textContent = "No messages have been published yet. Be the first to leave one.";
      messagesList.appendChild(empty);
      return;
    }

    messages.slice(0, 8).forEach(item => {
      messagesList.appendChild(createMessageCard(item));
    });
  } catch (error) {
    console.error("Could not load approved birthday messages:", error);
    messagesList.innerHTML = '<p class="messages-empty">Messages are temporarily unavailable. Please try again later.</p>';
  }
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
