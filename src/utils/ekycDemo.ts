export interface DemoIdentityPreset {
  id: string;
  fullName: string;
  age: number;
  gender: 'Nam' | 'Nữ';
  birthDate: string;
  hometown: string;
  demoCccd: string;
  issueDate: string;
  levelLabel: string;
}

export const DEMO_IDENTITY_PRESETS: DemoIdentityPreset[] = [
  {
    id: 'preset-1',
    fullName: 'Nguyễn Minh Thư',
    age: 23,
    gender: 'Nữ',
    birthDate: '14/05/2003',
    hometown: 'Quận 3, TP. Hồ Chí Minh',
    demoCccd: '079303001289',
    issueDate: '10/08/2021',
    levelLabel: 'Định danh mức 2 (Mô phỏng)',
  },
  {
    id: 'preset-2',
    fullName: 'Trần Quốc Bảo',
    age: 25,
    gender: 'Nam',
    birthDate: '22/09/2001',
    hometown: 'Cầu Giấy, Hà Nội',
    demoCccd: '001201004567',
    issueDate: '18/06/2022',
    levelLabel: 'Định danh mức 2 (Mô phỏng)',
  },
];

/** Mask a 9–12 digit ID number so only first 4 and last 4 characters stay visible. */
export function maskCccdNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 8) return '0793••••1289';
  return `${digits.slice(0, 4)}••••${digits.slice(-4)}`;
}

/** Validate a simulated CCCD input (9 or 12 digits). */
export function isValidDemoCccd(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 9 || digits.length === 12;
}

/** Generate a deterministic 9x9 matrix for a mock VNeID QR code preview. */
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
