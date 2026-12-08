/**
 * calendar.js — RITA & ISAAC — THE ART OF FOREVER
 * "Add to my calendar" — generates and downloads an .ics file.
 *
 * Times are stored in UTC (Z) so the event does not shift to an incorrect
 * date on devices in other timezones.
 *   Wedding: 2027-01-23, 13:00 Africa/Lagos (UTC+1, no DST) => 12:00 UTC.
 */

import { weddingData, weddingStartUTC, weddingEndUTC } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const addCalendarBtn = document.getElementById("addToCalendar");
const calendarWeekdays = document.getElementById("calendarWeekdays");
const calendarDaysBody = document.getElementById("calendarDays");

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
// .ics datetime format: YYYYMMDDTHHMMSSZ (UTC)
function formatIcsDate(ts) {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, "0");
  return (
    d.getUTCFullYear() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    "T" +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) +
    "Z"
  );
}

function escapeIcs(text) {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/* ------------------------------------------------------------------ */
/*  .ics content                                                      */
/* ------------------------------------------------------------------ */
function buildIcs() {
  const c = weddingData.calendar;
  const now = new Date();

  // Wedding: 13:00 Africa/Lagos (UTC+1, no DST) = 12:00 UTC on 2027-01-23.
  // Derived from wedding-data.js (single source of truth) so the .ics always
  // matches the configured wedding date/time. Stored as UTC (Z) so the event
  // never shifts across timezones.
  const startUTC = weddingStartUTC;
  const endUTC   = weddingEndUTC;

  const dtstart = formatIcsDate(startUTC);
  const dtend   = formatIcsDate(endUTC);
  const dtstamp = formatIcsDate(now.getTime());

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Rita & Isaac//The Art of Forever//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:" + c.uid,
    "DTSTAMP:" + dtstamp,
    "DTSTART:" + dtstart,
    "DTEND:" + dtend,
    "SUMMARY:" + escapeIcs(c.title),
    "DESCRIPTION:" + escapeIcs(c.description),
    "LOCATION:" + escapeIcs(c.location),
    "BEGIN:VALARM",
    "TRIGGER:-PT60M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Reminder: Wedding ceremony of Rita & Isaac starting soon",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  return ics;
}

/* ------------------------------------------------------------------ */
/*  Download                                                          */
/* ------------------------------------------------------------------ */
function downloadIcs() {
  const ics = buildIcs();
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "rita-isaac-wedding-2027-01-23.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/* ------------------------------------------------------------------ */
/*  Calendar grid (January 2027)                                      */
/* ------------------------------------------------------------------ */
// January 2027 begins on a Friday (2027-01-01 = Friday). The 23rd is a
// Saturday — the wedding day. We render a Sun–Sat grid with the wedding
// day highlighted and padding days from adjacent months dimmed.
function renderCalendarGrid() {
  if (!calendarWeekdays || !calendarDaysBody) return;

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  calendarWeekdays.innerHTML = weekdays.map((day) => `<th scope="col">${day}</th>`).join("");

  const year = 2027;
  const monthIndex = 0; // January
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const startOffset = firstDay.getUTCDay(); // 0 = Sunday
  const daysInMonth = 31;
  const weddingDay = 23;

  let date = 1;
  const rows = [];

  // First week (may have padding days before the 1st)
  let row = "<tr>";
  for (let i = 0; i < 7; i++) {
    if (i < startOffset || date > daysInMonth) {
      row += '<td class="other-month"></td>';
    } else {
      const isWedding = date === weddingDay;
      row += `<td class="${isWedding ? "highlight" : ""}">${date}</td>`;
      date++;
    }
  }
  row += "</tr>";
  rows.push(row);

  // Remaining weeks
  while (date <= daysInMonth) {
    row = "<tr>";
    for (let i = 0; i < 7; i++) {
      if (date > daysInMonth) {
        row += '<td class="other-month"></td>';
      } else {
        const isWedding = date === weddingDay;
        row += `<td class="${isWedding ? "highlight" : ""}">${date}</td>`;
        date++;
      }
    }
    row += "</tr>";
    rows.push(row);
  }

  calendarDaysBody.parentElement.innerHTML = rows.join("");
}

/* ------------------------------------------------------------------ */
/*  Init                                                              */
/* ------------------------------------------------------------------ */
function initCalendar() {
  if (!addCalendarBtn) return;
  addCalendarBtn.addEventListener("click", (e) => {
    e.preventDefault();
    downloadIcs();
  });

  renderCalendarGrid();
}

initCalendar();
