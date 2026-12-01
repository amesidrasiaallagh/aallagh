/**
 * Text and Station Normalization Utilities
 * Ensures seamless handling whether the user uses Greek (Α, Β, Ε...) or English (A, B, E...)
 * keyboard layout or character set.
 */

// Greek vs Latin uppercase mapping for station codes
export function normalizeStationCode(code: string): string {
  if (!code) return '';
  let trimmed = code.trim();

  // Replace lowercase Greek and Latin station indicators with uppercase Greek
  // Handle prefixes and letter variants
  let res = '';
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === 'A' || ch === 'a' || ch === 'α' || ch === 'Α') {
      res += 'Α';
    } else if (ch === 'B' || ch === 'b' || ch === 'β' || ch === 'Β') {
      res += 'Β';
    } else if (ch === 'E' || ch === 'e' || ch === 'ε' || ch === 'Ε') {
      res += 'Ε';
    } else {
      res += ch.toUpperCase();
    }
  }

  // Standardize single space after series letter if followed directly by number (e.g. "Α1-1" -> "Α 1-1", "Α101" -> "Α 101")
  res = res.replace(/^([ΑΒΕ])(\d)/, '$1 $2');

  return res.trim();
}

/**
 * Checks equality between two station codes ignoring Greek/Latin differences
 */
export function isStationEqual(code1: string, code2: string): boolean {
  return normalizeStationCode(code1) === normalizeStationCode(code2);
}

/**
 * Checks if a station belongs to A' Center (starts with Greek Α or English A)
 */
export function isStationA(code: string): boolean {
  const norm = normalizeStationCode(code);
  return norm.startsWith('Α');
}

/**
 * Checks if a station belongs to B' Center (starts with Greek Β or English B)
 */
export function isStationB(code: string): boolean {
  const norm = normalizeStationCode(code);
  return norm.startsWith('Β');
}

/**
 * Checks if a station belongs to E' Center (starts with Greek Ε or English E)
 */
export function isStationE(code: string): boolean {
  const norm = normalizeStationCode(code);
  return norm.startsWith('Ε');
}

/**
 * Normalizes any text for search / filtering purposes:
 * - strips accents (τόνους)
 * - maps Greek and Latin homoglyphs (A/a/Α/α, B/b/Β/β, E/e/Ε/ε, H/h/Η/η, etc.)
 * - converts to lowercase
 */
export function normalizeForSearch(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics / accents
    .replace(/[αa]/g, 'α')
    .replace(/[βb]/g, 'β')
    .replace(/[γg]/g, 'γ')
    .replace(/[δd]/g, 'δ')
    .replace(/[εe]/g, 'ε')
    .replace(/[ζz]/g, 'ζ')
    .replace(/[ηh]/g, 'η')
    .replace(/[θ]/g, 'θ')
    .replace(/[ιi]/g, 'ι')
    .replace(/[κk]/g, 'κ')
    .replace(/[λl]/g, 'λ')
    .replace(/[μm]/g, 'μ')
    .replace(/[νn]/g, 'ν')
    .replace(/[ξ]/g, 'ξ')
    .replace(/[οo]/g, 'ο')
    .replace(/[πp]/g, 'π')
    .replace(/[ρr]/g, 'ρ')
    .replace(/[σςs]/g, 'σ')
    .replace(/[τt]/g, 'τ')
    .replace(/[υyu]/g, 'υ')
    .replace(/[φf]/g, 'φ')
    .replace(/[χx]/g, 'χ')
    .replace(/[ψ]/g, 'ψ')
    .replace(/[ωw]/g, 'ω');
}

/**
 * Checks whether target string contains query string ignoring Greek vs Latin differences and accents
 */
export function matchesSearch(target: string | undefined | null, query: string | undefined | null): boolean {
  if (!query || !query.trim()) return true;
  if (!target || !target.trim()) return false;
  return normalizeForSearch(target).includes(normalizeForSearch(query));
}

export type AnyKeyboardEvent = KeyboardEvent | { key: string; code?: string };

/**
 * Check if a keyboard event was the 'A' / 'Α' key (either English or Greek layout)
 */
export function isKeyA(e: AnyKeyboardEvent): boolean {
  return (
    e.key === 'a' ||
    e.key === 'A' ||
    e.key === 'α' ||
    e.key === 'Α' ||
    e.code === 'KeyA'
  );
}

/**
 * Check if a keyboard event was the 'B' / 'Β' key (either English or Greek layout)
 */
export function isKeyB(e: AnyKeyboardEvent): boolean {
  return (
    e.key === 'b' ||
    e.key === 'B' ||
    e.key === 'β' ||
    e.key === 'Β' ||
    e.code === 'KeyB'
  );
}

/**
 * Returns current time in strict 24-hour HH:mm format (e.g. "14:30", "08:05")
 */
export function getCurrentTime24(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Ensures any time string is normalized to strict 24-hour format (HH:mm), converting πμ/μμ/AM/PM
 * and handling formats like "14:30", "8:15", "1430", "830".
 */
export function formatTo24Hour(timeStr?: string): string {
  if (!timeStr) return getCurrentTime24();
  const trimmed = timeStr.trim();
  if (!trimmed) return getCurrentTime24();

  // Clean HH:mm (e.g., "14:30" or "8:05")
  const simpleMatch = trimmed.match(/^(\d{1,2}):(\d{1,2})$/);
  if (simpleMatch) {
    let hh = parseInt(simpleMatch[1], 10);
    let mm = parseInt(simpleMatch[2], 10);
    if (isNaN(hh)) hh = 0;
    if (isNaN(mm)) mm = 0;
    hh = Math.min(23, Math.max(0, hh));
    mm = Math.min(59, Math.max(0, mm));
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  // Matches 3 or 4 digits without colon e.g. "1430" -> 14:30, "830" -> 08:30
  const digitsMatch = trimmed.match(/^(\d{3,4})$/);
  if (digitsMatch) {
    const d = digitsMatch[1];
    const hhStr = d.length === 3 ? d.slice(0, 1) : d.slice(0, 2);
    const mmStr = d.length === 3 ? d.slice(1, 3) : d.slice(2, 4);
    let hh = Math.min(23, Math.max(0, parseInt(hhStr, 10)));
    let mm = Math.min(59, Math.max(0, parseInt(mmStr, 10)));
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  // Matches "08:30 π.μ." or "2:15 μ.μ." or "2:15 PM" or "8.30"
  const ampmMatch = trimmed.match(/^(\d{1,2})[:.](\d{1,2})\s*(π\.?μ\.?|μ\.?μ\.?|am|pm)?/i);
  if (ampmMatch) {
    let hh = parseInt(ampmMatch[1], 10);
    let mm = parseInt(ampmMatch[2], 10);
    const modifier = (ampmMatch[3] || '').toLowerCase().replace(/\./g, '');

    if (modifier === 'μμ' || modifier === 'pm') {
      if (hh < 12) hh += 12;
    } else if (modifier === 'πμ' || modifier === 'am') {
      if (hh === 12) hh = 0;
    }
    hh = Math.min(23, Math.max(0, hh));
    mm = Math.min(59, Math.max(0, mm));
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  return trimmed;
}

/**
 * Robust copy-to-clipboard function that works in standard and sandboxed iframe environments
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  // Attempt standard navigator.clipboard API
  if (navigator?.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback below
    }
  }

  // Fallback to execCommand
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    textArea.setAttribute('readonly', '');
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch (err) {
    console.error('Fallback copy failed:', err);
    return false;
  }
}

/**
 * Robust copy HTML + Plain text to clipboard with multi-level fallback
 */
export async function copyHtmlAndTextToClipboard(htmlContent: string, plainTextContent: string): Promise<boolean> {
  // 1. Try modern ClipboardItem API if available
  if (navigator?.clipboard?.write && typeof ClipboardItem !== 'undefined') {
    try {
      const blobHtml = new Blob([htmlContent], { type: 'text/html' });
      const blobText = new Blob([plainTextContent], { type: 'text/plain' });
      const item = new ClipboardItem({
        'text/html': blobHtml,
        'text/plain': blobText,
      });
      await navigator.clipboard.write([item]);
      return true;
    } catch {
      // fallback to text only or execCommand
    }
  }

  // 2. Try copying plain text via writeText
  if (navigator?.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(plainTextContent);
      return true;
    } catch {
      // fallback below
    }
  }

  // 3. Fallback to execCommand with HTML container
  try {
    const container = document.createElement('div');
    container.innerHTML = htmlContent;
    container.style.position = 'fixed';
    container.style.left = '-999999px';
    container.style.top = '-999999px';
    document.body.appendChild(container);

    const range = document.createRange();
    range.selectNodeContents(container);
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
      selection.addRange(range);
    }

    const successful = document.execCommand('copy');
    if (selection) {
      selection.removeAllRanges();
    }
    document.body.removeChild(container);
    if (successful) return true;
  } catch {
    // fallback to textarea plain text
  }

  return copyTextToClipboard(plainTextContent);
}
