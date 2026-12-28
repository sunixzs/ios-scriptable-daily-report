/**
 * iOS Scriptable Daily Report
 *
 * Generates a personalized daily report using
 * Scriptable and Apple Shortcuts.
 *
 * @author  sunixzs
 * @license MIT
 * @see     https://github.com/sunixzs/ios-scriptable-daily-report
 *
 * Copyright (c) 2026 sunixzs
 */

// Daily Report v0.2 • Scriptable for iOS
// Shortcuts supplies Apple Weather and sends the returned text.
const settings = {
  name: "", // Optional. Set this in your local copy.
  dayOffset: 0,
  showFeelsLike: true,
  showWind: true,
  showHumidity: true,
  showVisibility: false,
  showUV: false,
  showDaylight: true,
  debug: false
};

const weather = args.shortcutParameter || {};
const today = new Date();
today.setHours(0, 0, 0, 0);
today.setDate(today.getDate() + settings.dayOffset);
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);

function formatter(pattern) {
  const format = new DateFormatter();
  format.locale = "en_GB";
  format.dateFormat = pattern;
  return format;
}

const dateFormatter = formatter("EEEE, d MMMM yyyy");
const timeFormatter = formatter("HH:mm");

function number(value) {
  let s = String(value ?? "").replace(/[^\d.,-]/g, "");
  if (!s) return NaN;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  return Number(s);
}

function extractTime(value) {
  const match = String(value || "").match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return match[1].padStart(2, "0") + ":" + match[2];
}

function minutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function compass(degrees) {
  const directions = [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"
  ];
  return directions[Math.round(degrees / 22.5) % 16];
}

function weatherIcon(condition) {
  const c = String(condition || "").toLowerCase();
  if (/thunder|storm/.test(c)) return "⛈️";
  if (/snow|flurr/.test(c)) return "🌨️";
  if (/rain|drizzle|sleet|freezing/.test(c)) return "🌧️";
  if (/fog|mist|haze/.test(c)) return "🌫️";
  if (/partly|mostly clear/.test(c)) return "🌤️";
  if (/cloud|overcast/.test(c)) return "☁️";
  if (/clear|sunny/.test(c)) return "☀️";
  if (/wind/.test(c)) return "💨";
  return "🌡️";
}

function precipitationMM(value) {
  const n = number(value);
  const unit = String(value).trim();
  if (/mm$/i.test(unit)) return n;
  if (/cm$/i.test(unit)) return n * 10;
  if (/m$/i.test(unit)) return n * 1000;
  return NaN;
}

const greeting = "☀️ Good morning" + (settings.name ? ", " + settings.name : "") + "!";
const sections = [greeting + "\n" + dateFormatter.string(today)];

if (weather.condition || weather.temperature) {
  const lines = [];
  let current = weatherIcon(weather.condition) + " " +
    [weather.condition, weather.temperature].filter(Boolean).join(" · ");
  if (settings.showFeelsLike && weather.feelsLike) {
    current += " (feels like " + weather.feelsLike + ")";
  }
  lines.push(current);
  if (weather.low && weather.high) {
    lines.push("↓ " + weather.low + " · ↑ " + weather.high);
  }

  let chance = number(weather.precipitationChance);
  if (Number.isFinite(chance)) {
    if (chance <= 1 && !String(weather.precipitationChance).includes("%")) {
      chance *= 100;
    }
    let rain = "🌧️ Precipitation: " + Math.round(chance) + "%";
    const amount = precipitationMM(weather.precipitationAmount);
    if (chance > 0 && Number.isFinite(amount)) {
      rain += " · " + amount.toFixed(1) + " mm";
    }
    lines.push(rain);
  }

  const wind = number(weather.windSpeed);
  const direction = number(weather.windDirection);
  if (settings.showWind && Number.isFinite(wind)) {
    let windText = "💨 Wind: " + wind.toFixed(1) + " km/h";
    if (Number.isFinite(direction)) windText += " " + compass(direction);
    lines.push(windText);
  }
  const humidity = number(weather.humidity);
  if (settings.showHumidity && Number.isFinite(humidity)) {
    lines.push("💧 Humidity: " + humidity + "%");
  }
  if (settings.showVisibility && weather.visibility) {
    let visibility = number(weather.visibility);
    if (!String(weather.visibility).includes("km")) visibility /= 1000;
    if (Number.isFinite(visibility)) {
      lines.push("👁️ Visibility: " + visibility.toFixed(1) + " km");
    }
  }
  if (settings.showUV && weather.uvIndex != null) {
    lines.push("🔆 UV index: " + weather.uvIndex);
  }
  sections.push(lines.join("\n"));
}

const sunrise = extractTime(weather.sunrise);
const sunset = extractTime(weather.sunset);
if (sunrise && sunset) {
  const lines = ["🌅 " + sunrise + " · 🌇 " + sunset];
  const duration = minutes(sunset) - minutes(sunrise);
  if (settings.showDaylight && duration >= 0) {
    lines.push("☀️ Daylight: " + Math.floor(duration / 60) + "h " + duration % 60 + "m");
  }
  sections.push(lines.join("\n"));
}

// Keep every occurrence that overlaps the local day, including overnight events.
const calendars = await Calendar.forEvents();
const events = await CalendarEvent.between(today, tomorrow, calendars);
const matching = events
  .filter(e => e.startDate < tomorrow && e.endDate > today)
  .sort((a, b) => a.startDate - b.startDate);
const allDay = matching.filter(e => e.isAllDay);
const timed = matching.filter(e => !e.isAllDay);

if (allDay.length) {
  sections.push("📌 All-day events\n" + allDay.map(e => "• " + e.title).join("\n"));
}

function appointment(event) {
  const {startDate, endDate, title} = event;
  const start = startDate < today ? "↤" : timeFormatter.string(startDate);
  const end = endDate > tomorrow ? "↦" :
    endDate.getTime() === tomorrow.getTime() ? "24:00" : timeFormatter.string(endDate);
  if (start === "↤" && end === "↦") return "↤ " + title + " ↦";
  if (start === "↤") return "↤ " + end + " " + title;
  if (end === "↦") return start + " ↦ " + title;
  return start + "–" + end + " " + title;
}

if (timed.length) {
  sections.push("📅 Today's schedule\n" + timed.map(appointment).join("\n"));
}

const report = sections.join("\n\n");
if (settings.debug) console.log(report);
if (config.runsInApp) await QuickLook.present(report);
Script.setShortcutOutput(report);
Script.complete();
