import { siteConfig } from '../data/site-config.js';

const WEEKEND_DAYS = new Set(['Fri', 'Sat', 'Sun']);

export function getKolkataNowParts(now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: siteConfig.hours.timeZone,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const lookup = (type) => parts.find((part) => part.type === type)?.value ?? '';

  const weekday = lookup('weekday');
  const rawHour = Number.parseInt(lookup('hour'), 10);
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number.parseInt(lookup('minute'), 10);
  const dateStr = `${lookup('year')}-${lookup('month')}-${lookup('day')}`;

  return { weekday, hour, minute, dateStr };
}

export function getScheduleWindowForWeekday(weekday) {
  const isWeekend = WEEKEND_DAYS.has(weekday);
  const id = isWeekend ? 'weekend' : 'weekday';
  return (
    siteConfig.hours.schedule.find((row) => row.id === id) ??
    siteConfig.hours.schedule[0]
  );
}

export function getLiveOpenStatus(now = new Date()) {
  const { weekday, hour, minute } = getKolkataNowParts(now);
  const todayWindow = getScheduleWindowForWeekday(weekday);
  const currentMinutes = hour * 60 + minute;
  const openMinutes = todayWindow.openHour * 60 + todayWindow.openMinute;
  const closeMinutes = todayWindow.closeHour * 60 + todayWindow.closeMinute;

  const isOpen = currentMinutes >= openMinutes && currentMinutes < closeMinutes;
  const label = isOpen
    ? `Open now · until ${todayWindow.closeDisplay}`
    : `Closed · opens at ${todayWindow.openDisplay}`;

  return {
    isOpen,
    label,
    todayGroup: todayWindow.id,
    todayWindow,
  };
}

export function formatMinutes12Hour(totalMinutes) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function getWeekdayForIsoDate(dateStr) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return 'Mon';
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    timeZone: siteConfig.hours.timeZone,
    weekday: 'short',
  }).format(date);
}

export function generateReservationTimeSlots(dateStr) {
  const weekday = getWeekdayForIsoDate(dateStr);
  const win = getScheduleWindowForWeekday(weekday);
  const startMinutes = win.openHour * 60 + win.openMinute;
  const lastSlotMinutes = win.closeHour * 60 + win.closeMinute - 60;

  const slots = [];
  for (let m = startMinutes; m <= lastSlotMinutes; m += 30) {
    slots.push(formatMinutes12Hour(m));
  }
  return slots;
}

export function validateReserveForm(values) {
  const errors = {};

  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Enter your name.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date || '')) {
    errors.date = 'Choose a date.';
  }

  const validSlots = values.date ? generateReservationTimeSlots(values.date) : [];
  if (!values.time || (validSlots.length > 0 && !validSlots.includes(values.time))) {
    errors.time = 'Select an available time.';
  }

  const guestCount = Number.parseInt(values.guests, 10);
  if (!Number.isFinite(guestCount) || guestCount < 1 || guestCount > 30) {
    errors.guests = 'Enter number of guests.';
  }

  return errors;
}

export function buildWhatsAppReserveUrl(values) {
  const message = [
    `Hi ${siteConfig.name}, I would like to reserve a table.`,
    `Name: ${values.name.trim()}`,
    `Date: ${values.date}`,
    `Time: ${values.time}`,
    `Guests: ${values.guests}`,
  ].join('\n');

  return `https://wa.me/${siteConfig.phone.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const GROUP_OCCASIONS = [
  'Birthday',
  'Family Dinner',
  'Friends Gathering',
  'Team / Meetup',
  'Custom Spread',
];

export function validateGroupBookingForm(values) {
  const errors = {};

  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Enter host name.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date || '')) {
    errors.date = 'Choose a date.';
  }

  const validSlots = values.date
    ? generateReservationTimeSlots(values.date)
    : [];
  if (!values.time || (validSlots.length > 0 && !validSlots.includes(values.time))) {
    errors.time = 'Select an available time.';
  }

  const guestCount = Number.parseInt(values.guests, 10);
  if (!Number.isFinite(guestCount) || guestCount < 6 || guestCount > 60) {
    errors.guests = 'Enter between 6 and 60 guests for group bookings.';
  }

  return errors;
}

export function buildWhatsAppGroupUrl(values) {
  const lines = [
    `Hi ${siteConfig.name}, I would like to inquire about a group / party booking.`,
    `Host Name: ${values.name.trim()}`,
    `Occasion: ${values.occasion}`,
    `Guests: ${values.guests}`,
    `Date: ${values.date}`,
    `Preferred Time: ${values.time}`,
  ];

  const trimmedNotes = (values.notes || '').trim();
  if (trimmedNotes.length > 0) {
    lines.push(`Notes: ${trimmedNotes}`);
  }

  return `https://wa.me/${siteConfig.phone.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppHalfAndHalfUrl(leftPizzaName, rightPizzaName) {
  const message = [
    `Hi ${siteConfig.name}, I would like to order a Half & Half wood-fired pizza.`,
    `Left Half: ${leftPizzaName.trim()}`,
    `Right Half: ${rightPizzaName.trim()}`,
    'Please confirm availability and final price.',
  ].join('\n');

  return `https://wa.me/${siteConfig.phone.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
