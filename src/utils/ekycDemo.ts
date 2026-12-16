/** Mask an ID string while preserving the user's entered characters (never fabricating fake digits). */
export function maskCccdNumber(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return '';
  const compact = cleaned.replace(/\s+/g, '');
  if (compact.length >= 8) {
    return `${compact.slice(0, 4)}••••${compact.slice(-4)}`;
  }
  if (compact.length >= 4) {
    return `${compact.slice(0, 2)}••${compact.slice(-1)}`;
  }
  return compact;
}

/** Accept any non-empty simulated CCCD/ID input, or allow flexible custom entry. */
export function isValidDemoCccd(raw: string): boolean {
  return raw.trim().length > 0;
}

/** Generate a deterministic 9x9 matrix for a VNeID QR code preview. */
export function buildMockQrMatrix(seedText: string): boolean[][] {
  const size = 9;
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const grid: boolean[][] = [];
  for (let r = 0; r < size; r += 1) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c += 1) {
      const isCornerFinder =
        (r < 3 && c < 3) ||
        (r < 3 && c >= size - 3) ||
        (r >= size - 3 && c < 3);
      if (isCornerFinder) {
        const localR = r < 3 ? r : r - (size - 3);
        const localC = c < 3 ? c : c - (size - 3);
        row.push(
          localR === 0 ||
            localR === 2 ||
            localC === 0 ||
            localC === 2 ||
            (localR === 1 && localC === 1),
        );
      } else {
        const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        row.push(bit === 1);
      }
    }
    grid.push(row);
  }
  return grid;
}

export function formatVerificationTime(date = new Date()): string {
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}
