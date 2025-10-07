// helper.js

/**
 * Format a date string into "DD-MMM-YYYY (hh:mm AM/PM)" in UTC
 * @param {string|Date} dateInput
 * @returns {string} formatted date
 */
export function formatUTCDate(dateInput) {
  if (!dateInput) return "";

  const d = new Date(dateInput);
  if (isNaN(d)) return "";

  const day = String(d.getUTCDate()).padStart(2, "0");
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun",
                      "Jul","Aug","Sep","Oct","Nov","Dec"];
  const month = monthNames[d.getUTCMonth()];
  const year = d.getUTCFullYear();

  let hours = d.getUTCHours();
  const minutes = String(d.getUTCMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12; // convert 0 → 12

  return `${day}-${month}-${year} (${hours}:${minutes} ${ampm})`;
}


