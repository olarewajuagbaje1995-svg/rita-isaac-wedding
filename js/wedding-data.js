/**
 * Wedding data configuration — RITA & ISAAC — THE ART OF FOREVER
 *
 * Central configuration object. All website content is editable here without
 * searching through multiple HTML files.
 *
 * IMPORTANT NOTES (source research):
 *   - The reference site (withjoy.com/rita-and-tolu) displays "Rita & Tolu".
 *   - This project's authoritative names are Rita Aruoriwo-Oghene and Isaac Tolulope (Rita & Isaac).
 *   - No personal relationship story, venue address, or ceremony time was published
 *     on the reference site. Story content is therefore an editable placeholder
 *     and should be confirmed/supplied by the couple.
 *   - No soundtrack was supplied; the music control stays inactive until a file
 *     is placed at assets/audio/.
 */

const weddingData = {
  monogram: "R | I",

  couple: {
    bride: "Rita Aruoriwo-Oghene",
    groom: "Isaac Tolulope",
    display: "Rita & Isaac"
  },

  families: [
    "The Families of Late Mr and Mrs Esomovie",
    "Elder and Mrs Oyedele"
  ],

  date: "2027-01-23",
  time: "13:00",
  timezone: "Africa/Lagos",
  dateDisplay: "Saturday, 23rd January, 2027",
  timeDisplay: "1:00 PM",

  venue: {
    name: "AR EVENT PLACE",
    address: "Along Ewhere Road, before the Glass Church, Agbarho, Delta State, Nigeria"
  },

  dressCode: [
    "Dusty Rose",
    "Plum"
  ],

  contact: {
    display: "0904 809 9590",
    whatsapp: "2349048099590"
  },

  scripture: {
    text: "And above all these things put on love, which is the bond of perfection.",
    reference: "Colossians 3:14"
  },

  closing: "Your presence is our greatest gift.",

  // Images (only real downloaded photographs are referenced; missing ones are placeholders)
  images: {
    hero: "assets/images/hero-couple.jpg",
    couplePortrait01: "assets/images/couple-portrait-01.jpg",
    couplePortrait02: "assets/images/couple-portrait-02.jpg",
    engagement01: "assets/images/engagement-01.jpg",
    // The following are not yet supplied — update when photos are provided:
    gallery02: null,
    gallery03: null,
    storyPhoto01: null,
    closingPhoto: null
  },

  // Story content — editable placeholder; replace with the couple's real story.
  story: {
    heading: "Every love story is beautiful",
    subheading: "But ours is our favourite.",
    stages: [
      {
        title: "The Beginning",
        body: "Rita and Isaac's story begins with a moment neither of them could have known would change everything.",
        image: null,
        details: "Placeholder content. The couple should supply the real story of how they met."
      },
      {
        title: "The Connection",
        body: "What started as an acquaintance grew into a deep connection built on friendship, respect and love.",
        image: null,
        details: "Placeholder content. The couple should supply the real story of their connection."
      },
      {
        title: "The Journey",
        body: "Together they have walked a journey of growth, laughter, and shared dreams.",
        image: null,
        details: "Placeholder content. The couple should supply the real story of their journey."
      },
      {
        title: "The Promise",
        body: "A promise made in love, witnessed by family, sealed for a lifetime.",
        image: null,
        details: "Placeholder content. The couple should supply the real story of the proposal/promise."
      },
      {
        title: "The Forever",
        body: "On 23rd January 2027, Rita and Isaac begin forever, surrounded by the people they love most.",
        image: null,
        details: "Placeholder content."
      }
    ]
  },

  // Programme — only the ceremony time is confirmed. Everything else is an editable placeholder.
  programme: [
    {
      time: "1:00 PM",
      title: "Wedding Ceremony",
      location: "AR EVENT PLACE, Agbarho, Delta State",
      confirmed: true
    },
    {
      time: "TBD",
      title: "Guest Arrival & Seating",
      location: "AR EVENT PLACE",
      confirmed: false,
      note: "Placeholder — to be confirmed by the family."
    },
    {
      time: "TBD",
      title: "Reception & Celebration",
      location: "AR EVENT PLACE",
      confirmed: false,
      note: "Placeholder — to be confirmed by the family."
    }
  ],

  // Dress code — editable hashtag (none invented).
  dressCodeMessage: "Come dressed in the colours of love as we celebrate this beautiful beginning.",
  dressCodeHashtag: null,

  // WhatsApp RSVP messages
  rsvp: {
    phone: "2349048099590",
    acceptMessage:
      "Hello Rita and Isaac! I am delighted to confirm my attendance at your wedding on Saturday, 23rd January 2027. Congratulations!",
    declineMessage:
      "Hello Rita and Isaac. Thank you so much for the invitation. Unfortunately, I will be unable to attend your wedding. Wishing you a beautiful celebration and a lifetime of happiness."
  },

  // Google Maps destination (exact, from spec)
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=AR+EVENT+PLACE%2C+ALONG+EWHERE+ROAD%2C+BEFORE+THE+GLASS+CHURCH%2C+AGBARHO%2C+DELTA+STATE%2C+NIGERIA",

  // Calendar (.ics) event
  calendar: {
    title: "Wedding Ceremony — Rita & Isaac",
    description:
      "Join us for the wedding ceremony of Rita Aruoriwo-Oghene and Isaac Tolulope.\nVenue: AR EVENT PLACE\nAlong Ewhere Road, before the Glass Church, Agbarho, Delta State, Nigeria.\nYour presence is our greatest gift.",
    location: "AR EVENT PLACE, Along Ewhere Road, before the Glass Church, Agbarho, Delta State, Nigeria",
    start: "20270123T130000",
    end: "20270123T150000",
    timezone: "Africa/Lagos",
    uid: "rita-isaac-wedding-20270123@artofforever"
  },

  source: "https://withjoy.com/rita-and-tolu"
};

/* ------------------------------------------------------------------ */
/*  Derived timestamps — single source of truth for the wedding moment */
/* ------------------------------------------------------------------ */
// Africa/Lagos observes WAT = UTC+1 year-round (no DST), so the explicit
// offset below yields a stable UTC timestamp independent of visitor locale.
// Ceremony: 2027-01-23 13:00 Lagos = 2027-01-23 12:00 UTC.
// Duration: 2 hours (1 PM – 3 PM Nigeria time), matching calendar.js.
const LAGOS_OFFSET_HOURS = 1;

function lagosToUTC(dateStr, timeStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hours, minutes] = timeStr.split(":").map(Number);
  return new Date(Date.UTC(year, month - 1, day, hours - LAGOS_OFFSET_HOURS, minutes, 0));
}

export const weddingStartUTC = lagosToUTC(weddingData.date, weddingData.time);
export const weddingEndUTC = new Date(weddingStartUTC.getTime() + 2 * 60 * 60 * 1000);

export { weddingData };
