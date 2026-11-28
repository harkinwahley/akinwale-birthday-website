
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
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

const reviewForm = document.querySelector("#reviewForm");
const reviewStatus = document.querySelector("#reviewStatus");
const reviewSubmit = document.querySelector("#reviewSubmit");
const reviewsList = document.querySelector("#reviewsList");
const averageRating = document.querySelector("#averageRating");
const averageStars = document.querySelector("#averageStars");
const reviewCount = document.querySelector("#reviewCount");

function setStatus(message, type = "") {
  reviewStatus.textContent = message;
  reviewStatus.className = `review-status ${type}`;
}

function makeReviewCard(review) {
  const card = document.createElement("article");
  card.className = "review-card";

  const top = document.createElement("div");
  top.className = "review-card-top";

  const name = document.createElement("span");
  name.className = "review-card-name";
  name.textContent = review.name || "A well-wisher";

  const stars = document.createElement("span");
  stars.className = "review-card-stars";
  stars.textContent =
    `${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`;

  const message = document.createElement("p");
  message.className = "review-card-message";
  message.textContent = review.message;

  top.append(name, stars);
  card.append(top, message);

  return card;
}

async function loadReviews() {
  try {
    const approvedQuery = query(
      collection(db, "reviews"),
      where("approved", "==", true),
      orderBy("createdAt", "desc"),
      limit(100)
    );

    const snapshot = await getDocs(approvedQuery);
    const reviews = snapshot.docs.map(doc => doc.data());

    reviewsList.replaceChildren();

    if (!reviews.length) {
      reviewsList.innerHTML =
        '<p class="reviews-empty">No reviews yet. Be the first to leave one.</p>';

      averageRating.textContent = "—";
      averageStars.textContent = "☆☆☆☆☆";
      reviewCount.textContent = "0";
      return;
    }

    const total = reviews.reduce(
      (sum, review) => sum + review.rating, 0
    );

    const average = total / reviews.length;

    averageRating.textContent = average.toFixed(1);

    averageStars.textContent =
      `${"★".repeat(Math.round(average))}${"☆".repeat(5 - Math.round(average))}`;

    reviewCount.textContent = String(reviews.length);

    reviews.slice(0, 6).forEach(review => {
      reviewsList.appendChild(makeReviewCard(review));
    });

  } catch (error) {
    console.error("Could not load reviews:", error);

    reviewsList.innerHTML =
      '<p class="reviews-empty">Reviews are temporarily unavailable.</p>';
  }
}

reviewForm?.addEventListener("submit", async event => {
  event.preventDefault();

  const selectedRating = reviewForm.querySelector(
    'input[name="rating"]:checked'
  );

  const name = reviewForm.querySelector("#reviewerName").value.trim();
  const message = reviewForm.querySelector("#reviewMessage").value.trim();

  if (!selectedRating) {
    setStatus("Please select a star rating.", "error");
    return;
  }

  if (!message) {
    setStatus("Please write a short review.", "error");
    return;
  }

  reviewSubmit.disabled = true;
  reviewSubmit.textContent = "Submitting...";

  try {
    await addDoc(collection(db, "reviews"), {
      ...(name ? { name } : {}),
      rating: Number(selectedRating.value),
      message,
      createdAt: serverTimestamp(),
      approved: false
    });

    reviewForm.reset();

    setStatus(
      "Thank you! Your review has been submitted and will appear after approval.",
      "success"
    );

  } catch (error) {
    console.error("Could not submit review:", error);

    setStatus(
      "Sorry, your review could not be submitted. Please try again.",
      "error"
    );

  } finally {
    reviewSubmit.disabled = false;
    reviewSubmit.innerHTML = 'Submit review <span>↗</span>';
  }
});

loadReviews();
