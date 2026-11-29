// Activity symbols
export const ICONS = [
  '<path d="M5 8H27V24H5Z"/><circle cx="12" cy="8" r="3" fill="var(--card)"/><circle cx="20" cy="8" r="3" fill="var(--card)"/><path d="M14 20V28M18 22V26" stroke-width="3"/>',
  '<path d="M6 5V27M26 5V27M6 10H26M6 22H26"/><circle cx="16" cy="10" r="3" fill="var(--card)"/><circle cx="16" cy="22" r="3" fill="var(--card)"/>',
  '<path d="M2 22H6M26 22H30M6 22L22 10"/><circle cx="6" cy="22" r="2.5" fill="var(--card)"/><circle cx="26" cy="22" r="2.5" fill="var(--card)"/>',
  '<path d="M2 16H6M26 8H30M26 24H30M6 16L22 9"/><circle cx="6" cy="16" r="2.5" fill="var(--card)"/><circle cx="26" cy="8" r="2.5" fill="var(--card)"/><circle cx="26" cy="24" r="2.5" fill="var(--card)"/>',
  '<path d="M4 16L16 5L28 16M8 14V27H24V14"/><path d="M17 15L13 22H18L15 27"/>',
];
export const ico = (i) =>
  `<svg class="ico" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[i]}</svg>`;
