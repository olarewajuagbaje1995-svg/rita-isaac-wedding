/**
 * interactions.js — RITA & TOLU — THE ART OF FOREVER
 * Expand/collapse interactions (programme timeline) + WhatsApp RSVP links.
 */

import { weddingData } from "./wedding-data.js";

const toggleBtn = document.getElementById("toggleProgramme");
const collapse = document.getElementById("programmeCollapse");

const acceptBtn = document.getElementById("rsvpAccept");
const declineBtn = document.getElementById("rsvpDecline");

let expanded = false;

function createWhatsAppLink(message) {
  const phone = (weddingData && weddingData.contact && weddingData.contact.whatsapp) || "2349048099590";
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function initRsvpLinks() {
  if (!weddingData || !weddingData.rsvp) return;
  const { acceptMessage, declineMessage } = weddingData.rsvp;
  if (acceptBtn && acceptMessage) acceptBtn.href = createWhatsAppLink(acceptMessage);
  if (declineBtn && declineMessage) declineBtn.href = createWhatsAppLink(declineMessage);
}

function setExpanded(state) {
  expanded = state;
  if (collapse) {
    if (state) {
      collapse.classList.add("open");
    } else {
      collapse.classList.remove("open");
    }
  }
  if (toggleBtn) {
    toggleBtn.textContent = state ? "HIDE PROGRAMME" : "VIEW PROGRAMME";
    toggleBtn.setAttribute("aria-expanded", String(state));
  }
}

function initInteractions() {
  if (!toggleBtn || !collapse) return;

  toggleBtn.addEventListener("click", (e) => {
    e.preventDefault();
    setExpanded(!expanded);
  });

  // Initial state: collapsed
  setExpanded(false);

  initRsvpLinks();
  initHashtagCopy();
}

/* ------------------------------------------------------------------ */
/*  Copy hashtag to clipboard                                         */
/* ------------------------------------------------------------------ */
function initHashtagCopy() {
  const copyBtn = document.getElementById("copyHashtag");
  const closeCopyBtn = document.getElementById("copyClosingHashtag");

  const copyText = (text) => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return Promise.reject(new Error("clipboard unavailable"));
    return navigator.clipboard.writeText(text);
  };

  const setup = (btn, hashtagEl) => {
    if (!btn || !hashtagEl) return;
    btn.addEventListener("click", () => {
      const text = hashtagEl.textContent || hashtagEl.value || "";
      copyText(text).then(() => {
        const original = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = original;
        }, 1400);
      });
    });
  };

  setup(copyBtn, document.getElementById("hashtag"));
  setup(closeCopyBtn, document.getElementById("closingHashtag"));
}

initInteractions();
