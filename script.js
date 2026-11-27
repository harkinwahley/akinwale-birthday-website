const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuButton?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
}));

// Update this number to your WhatsApp number, including country code, without + or spaces.
const WHATSAPP_NUMBER = "2348187442098";

document.querySelector("#wishForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.querySelector("#guestName").value.trim();
  const message = document.querySelector("#wishMessage").value.trim();
  if (!name || !message) return;
  if (WHATSAPP_NUMBER.includes("X")) {
    alert("Before publishing, add your WhatsApp number in script.js (WHATSAPP_NUMBER).");
    return;
  }
  const text = `Happy birthday, Akinwale!%0A%0AFrom: ${encodeURIComponent(name)}%0A${encodeURIComponent(message)}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank", "noopener,noreferrer");
});
