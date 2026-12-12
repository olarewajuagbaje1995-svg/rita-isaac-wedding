/**
 * Wedding data configuration — RITA & TOLU — THE ART OF FOREVER
 *
 * Central configuration object. All website content is editable here without
 * searching through multiple HTML files.
 *
 * Source research:
 *   - The reference site (withjoy.com/rita-and-tolu) displays "Rita & Tolu".
 *   - This project's authoritative names are Rita Aruoriwo-Oghene and Tolulope (Rita & Tolu).
 *   - No personal relationship story, venue address, or ceremony time was published
 *     on the reference site. Rita's real story below was supplied directly by her.
 *   - No soundtrack was supplied; the music control stays hidden until a file
 *     is placed at assets/audio/.
 */

const weddingData = {
  monogram: "R | T",

  couple: {
    bride: "Rita Aruoriwo-Oghene",
    groom: "Tolulope Issac",
    display: "Rita & Tolu"
  },

  families: [
    "Late Mr. Augustine and Mrs. Christianah Esomovie",
    "Prince Samuel and Mrs. Adejoke Oyedele"
  ],

  date: "2027-02-27",
  time: "11:00",
  timezone: "Africa/Lagos",
  dateDisplay: "Saturday, 27th February, 2027",
  timeDisplay: "11:00 AM",

  schedule: [
    { title: "White Wedding", time: "11:00 AM" },
    { title: "Reception", time: "1:00 PM" }
  ],

  hashtag: "#RTLovestory2027",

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

  rsvpContacts: [
    { label: "Gift Contact", phone: "0904 809 9590", whatsapp: "2349048099590" },
    { label: "Tomiwa", phone: "0816 267 5466", whatsapp: "2348162675466" }
  ],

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

  // Story content — Rita's real story, supplied directly by her.
  story: {
    heading: "Our Story",
    subheading: "Rita's story, in her own words.",
    intro:
      "Our love story didn't begin at an airport or with some grand romantic gesture. " +
      "It started in school when I was a 100-level student, and he was serving " +
      "in my department as a corps member.",
    stages: [
      {
        title: "2019 — The Beginning",
        year: "2019",
        body:
          "I met Tolu in school when I was a 100-level student and he was serving " +
          "in my department as a corps member. Our first encounter was during our " +
          "departmental ID card collection — he wasn't particularly pleased because " +
          "some of us knew the departmental secretary, who skipped the queue for us. 😂",
        image: "assets/images/couple-portrait-01.jpg"
      },
      {
        title: "2020 — The Lockdown",
        year: "2020",
        body:
          "Only a few months after we met, the lockdown happened. I had to travel " +
          "home while he remained in school because he was still serving. By the time " +
          "I returned, he had finished his service and had already left. We continued " +
          "talking on the phone from 2020 onward, but we didn't see each other again " +
          "for years.",
        image: null
      },
      {
        title: "2023 — Reconnection",
        year: "2023",
        body:
          "In 2023 we were supposed to see each other around March. I was so nervous " +
          "that I even cancelled, but a friend's birthday party brought us together. " +
          "From 2019 through December 2022, while we were still friends, we talked " +
          "so much. We actually tried dating twice before — once when I was in 200 " +
          "level and again in 300 level — but neither lasted more than a week. 😂",
        image: "assets/images/couple-portrait-02.jpg"
      },
      {
        title: "2023 — Dating Begins",
        year: "2023",
        body:
          "We officially started dating in 2023, and we have literally talked every " +
          "single day since. Even when we are fighting, we find our way back to each " +
          "other. Looking back, I think we were always going to find our way back.",
        image: null
      },
      {
        title: "2027 — Forever",
        year: "2027",
        body:
          "On Saturday, 27th February 2027, Rita and Tolu begin forever, surrounded " +
          "by the people they love most.",
        image: "assets/images/engagement-01.jpg"
      }
    ],

    // Questions & answers supplied by Rita.
    qa: [
      {
        question: "How did you two meet?",
        answer:
          "It started in school when I was a 100-level student, and he was serving " +
          "in my department as a corps member. Our first encounter was during our " +
          "departmental ID card collection. Then one day I received a call from an " +
          "unknown number — it was him. He introduced himself and told me he had " +
          "gotten my number from my course representative.",
        source: "Rita"
      },
      {
        question: "Who made the first move — and how?",
        answer: null,
        source: "Rita",
        status: "awaiting",
        note:
          "He made the first move by texting me on New Year's Day. The rest of this " +
          "answer is awaiting the couple's additional response."
      },
      {
        question: "What was your first impression of each other?",
        answer:
          "My first impression of him was pretty simple: he's a fine guy! 😂 He was " +
          "also a corper, so I just thought he seemed like a pretty interesting " +
          "person. But honestly, the first thing I noticed was definitely how good-" +
          "looking he was.",
        source: "Rita"
      },
      {
        question: "When did you first realize you enjoyed being around each other?",
        answer:
          "I think I first realized I enjoyed being around him when he came to see " +
          "me at my hostel. I was a little reluctant at first, but as we started " +
          "talking, I really liked the questions he asked me — intelligent, " +
          "thoughtful, and genuinely engaging. After that, we started talking more " +
          "on the phone, and our conversations just flowed.",
        source: "Rita"
      },
      {
        question: "What's your favorite thing to do together?",
        answer: "We love paddleboarding and biking in the park!",
        source: "Rita"
      },
      {
        question:
          "What was the funniest or most awkward moment between you two in the early days?",
        answer:
          "One of the funniest and most awkward moments was when we finally got " +
          "the chance to see each other again after years apart. We met in 2019, " +
          "and only a few months later the lockdown happened. Although we continued " +
          "talking on the phone from 2020 onward, we didn't actually see each other " +
          "again for years. Then in 2023, I was so nervous about meeting that I even " +
          "cancelled — but a friend's birthday party brought us together. Another " +
          "funny memory was sitting under a statue at the Completed Building, talking " +
          "and talking until I lost track of time and the hostel was locked at 10 p.m. 😂",
        source: "Rita"
      },
      {
        question: "Who was more curious about the other person first?",
        answer:
          "Definitely him. 😂 He asks a lot of questions — a truckload of questions! " +
          "He has always been genuinely curious about me, and he remembers even the " +
          "tiniest details I tell him: my siblings' names, my friends, so many little " +
          "things about my life.",
        source: "Rita"
      },
      {
        question: "What made you become friends?",
        answer:
          "I think what drew me to him was how genuinely interested he was in my life. " +
          "He cared about my education and my grades, and we also talked a lot about " +
          "our families. Family is very important to me, and I realized quite early " +
          "that it was important to him too.",
        source: "Rita"
      },
      {
        question:
          "What is one thing you remember vividly about the early days of your friendship?",
        answer:
          "I couldn't bring myself to call him by his name. 😂 I thought he was way " +
          "older than me — probably by about 10 years! So instead of calling him Tolu, " +
          "I called him Corper Tolu. Looking back, it's funny to think about how formal " +
          "I was with someone who would eventually become my person.",
        source: "Rita"
      },
      {
        question: "Did it ever cross your mind that you would eventually end up together?",
        answer:
          "Honestly, not really. 😂 I genuinely didn't think we were going to end up " +
          "together. We were friends for years, and although I really enjoyed our " +
          "friendship and our conversations, marriage was definitely not something I " +
          "was imagining at the time.",
        source: "Rita"
      }
    ]
  },

  // Programme — ceremony and reception confirmed for Saturday 27 February 2027.
  programme: [
    {
      time: "11:00 AM",
      title: "White Wedding",
      location: "AR EVENT PLACE, Agbarho, Delta State",
      confirmed: true
    },
    {
      time: "1:00 PM",
      title: "Reception",
      location: "AR EVENT PLACE, Agbarho, Delta State",
      confirmed: true
    }
  ],

  // Dress code — editable hashtag (none invented).
  dressCodeMessage: "Come dressed in the colours of love as we celebrate this beautiful beginning.",
  dressCodeHashtag: null,

  // WhatsApp RSVP messages
  rsvp: {
    phone: "2349048099590",
    acceptMessage:
      "Hello Rita and Tolu! I am delighted to confirm my attendance at your wedding on Saturday, 27th February 2027. Congratulations!",
    declineMessage:
      "Hello Rita and Tolu. Thank you so much for the invitation. Unfortunately, I will be unable to attend your wedding. Wishing you a beautiful celebration and a lifetime of happiness."
  },

  // Google Maps destination (exact, from spec)
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=AR+EVENT+PLACE%2C+ALONG+EWHERE+ROAD%2C+BEFORE+THE+GLASS+CHURCH%2C+AGBARHO%2C+DELTA+STATE%2C+NIGERIA",

  // Calendar (.ics) event
  calendar: {
    title: "Wedding Ceremony — Rita & Tolu",
    description:
      "Join us for the wedding ceremony of Rita Aruoriwo-Oghene and Tolulope Issac.\nVenue: AR EVENT PLACE\nAlong Ewhere Road, before the Glass Church, Agbarho, Delta State, Nigeria.\nReception at 1:00 PM same venue.\nYour presence is our greatest gift.",
    location: "AR EVENT PLACE, Along Ewhere Road, before the Glass Church, Agbarho, Delta State, Nigeria",
    start: "20270227T110000",
    end: "20270227T130000",
    timezone: "Africa/Lagos",
    uid: "rita-tolu-wedding-20270227@artofforever"
  },

  source: "https://withjoy.com/rita-and-tolu"
};

/* ------------------------------------------------------------------ */
/*  Derived timestamps — single source of truth for the wedding moment */
/* ------------------------------------------------------------------ */
// Africa/Lagos observes WAT = UTC+1 year-round (no DST), so the explicit
// offset below yields a stable UTC timestamp independent of visitor locale.
// Ceremony: 2027-02-27 11:00 Lagos = 2027-02-27 10:00 UTC.
// Duration: 2 hours (11 AM – 1 PM Nigeria time), matching calendar.js.
const LAGOS_OFFSET_HOURS = 1;

function lagosToUTC(dateStr, timeStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hours, minutes] = timeStr.split(":").map(Number);
  return new Date(Date.UTC(year, month - 1, day, hours - LAGOS_OFFSET_HOURS, minutes, 0));
}

export const weddingStartUTC = lagosToUTC(weddingData.date, weddingData.time);
export const weddingEndUTC = new Date(weddingStartUTC.getTime() + 2 * 60 * 60 * 1000);

/* ------------------------------------------------------------------ */
/*  Central countdown configuration (single source of truth)          */
/* ------------------------------------------------------------------ */
// Africa/Lagos observes WAT = UTC+1 year-round (no DST), so the target
// instant is stable regardless of the visitor's device timezone.
// Ceremony: 2027-02-27 11:00 Lagos = 2027-02-27 10:00 UTC.
// endUTC is a temporary end-of-day state boundary (23:00 UTC = 00:00
// Lagos next day) used only to switch the after-wedding message. It is
// NOT an advertised reception time.
export const WEDDING_CONFIG = {
  startUTC: Date.UTC(2027, 1, 27, 10, 0, 0),
  endUTC: Date.UTC(2027, 1, 27, 23, 0, 0),
  timezone: "Africa/Lagos"
};

export { weddingData };
