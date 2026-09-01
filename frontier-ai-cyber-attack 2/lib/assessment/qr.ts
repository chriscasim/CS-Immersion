const VERSION = 5;
const SIZE = VERSION * 4 + 17;
const DATA_CODEWORDS = 108;
const ECC_CODEWORDS = 26;

const appendBits = (target: boolean[], value: number, length: number) => {
  for (let i = length - 1; i >= 0; i--) target.push(((value >>> i) & 1) !== 0);
};

function reedSolomon(data: number[], degree: number) {
  const exp = new Array<number>(512);
  const log = new Array<number>(256).fill(0);
  let value = 1;
  for (let i = 0; i < 255; i++) {
    exp[i] = value;
    log[value] = i;
    value <<= 1;
    if (value & 0x100) value ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
  const multiply = (a: number, b: number) => a === 0 || b === 0 ? 0 : exp[log[a] + log[b]];
  let divisor = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(divisor.length + 1).fill(0);
    divisor.forEach((coefficient, index) => { next[index] ^= coefficient; next[index + 1] ^= multiply(coefficient, exp[i]); });
    divisor = next;
  }
  const remainder = new Array<number>(degree).fill(0);
  for (const byte of data) {
    const factor = byte ^ remainder.shift()!;
    remainder.push(0);
    for (let i = 0; i < degree; i++) remainder[i] ^= multiply(divisor[i + 1], factor);
  }
  return remainder;
}

export function qrMatrix(text: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text));
  if (bytes.length > 106) throw new Error("QR content is too long");
  const dataBits: boolean[] = [];
  appendBits(dataBits, 0b0100, 4);
  appendBits(dataBits, bytes.length, 8);
  bytes.forEach((byte) => appendBits(dataBits, byte, 8));
  appendBits(dataBits, 0, Math.min(4, DATA_CODEWORDS * 8 - dataBits.length));
  while (dataBits.length % 8) dataBits.push(false);
  const data: number[] = [];
  for (let i = 0; i < dataBits.length; i += 8) data.push(dataBits.slice(i, i + 8).reduce((sum, bit, index) => sum | (bit ? 1 << (7 - index) : 0), 0));
  for (let pad = 0; data.length < DATA_CODEWORDS; pad++) data.push(pad % 2 === 0 ? 0xec : 0x11);
  const codewords = [...data, ...reedSolomon(data, ECC_CODEWORDS)];
  const bits: boolean[] = [];
  codewords.forEach((byte) => appendBits(bits, byte, 8));

  const modules = Array.from({ length: SIZE }, () => Array<boolean>(SIZE).fill(false));
  const functions = Array.from({ length: SIZE }, () => Array<boolean>(SIZE).fill(false));
  const setFunction = (row: number, col: number, dark: boolean) => { if (row >= 0 && col >= 0 && row < SIZE && col < SIZE) { modules[row][col] = dark; functions[row][col] = true; } };
  const finder = (centerRow: number, centerCol: number) => {
    for (let row = -4; row <= 4; row++) for (let col = -4; col <= 4; col++) {
      const distance = Math.max(Math.abs(row), Math.abs(col));
      setFunction(centerRow + row, centerCol + col, distance !== 2 && distance !== 4);
    }
  };
  finder(3, 3); finder(3, SIZE - 4); finder(SIZE - 4, 3);
  for (let i = 8; i < SIZE - 8; i++) { setFunction(6, i, i % 2 === 0); setFunction(i, 6, i % 2 === 0); }
  for (let row = -2; row <= 2; row++) for (let col = -2; col <= 2; col++) setFunction(30 + row, 30 + col, Math.max(Math.abs(row), Math.abs(col)) !== 1);
  for (let i = 0; i < 6; i++) { setFunction(i, 8, false); setFunction(8, i, false); }
  setFunction(7, 8, false); setFunction(8, 8, false); setFunction(8, 7, false);
  for (let i = 9; i < 15; i++) setFunction(8, 14 - i, false);
  for (let i = 0; i < 8; i++) setFunction(8, SIZE - 1 - i, false);
  for (let i = 8; i < 15; i++) setFunction(SIZE - 15 + i, 8, false);
  setFunction(SIZE - 8, 8, true);

  let bitIndex = 0;
  let upward = true;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right--;
    for (let vertical = 0; vertical < SIZE; vertical++) {
      const row = upward ? SIZE - 1 - vertical : vertical;
      for (let offset = 0; offset < 2; offset++) {
        const col = right - offset;
        if (!functions[row][col]) {
          const bit = bitIndex < bits.length && bits[bitIndex++];
          modules[row][col] = Boolean(bit) !== ((row + col) % 2 === 0);
        }
      }
    }
    upward = !upward;
  }

  const formatData = 0b01 << 3;
  let remainder = formatData << 10;
  for (let bit = 14; bit >= 10; bit--) if (((remainder >>> bit) & 1) !== 0) remainder ^= 0x537 << (bit - 10);
  const format = ((formatData << 10) | remainder) ^ 0x5412;
  const formatBit = (index: number) => ((format >>> index) & 1) !== 0;
  for (let i = 0; i < 6; i++) setFunction(i, 8, formatBit(i));
  setFunction(7, 8, formatBit(6)); setFunction(8, 8, formatBit(7)); setFunction(8, 7, formatBit(8));
  for (let i = 9; i < 15; i++) setFunction(8, 14 - i, formatBit(i));
  for (let i = 0; i < 8; i++) setFunction(8, SIZE - 1 - i, formatBit(i));
  for (let i = 8; i < 15; i++) setFunction(SIZE - 15 + i, 8, formatBit(i));
  setFunction(SIZE - 8, 8, true);
  return modules;
}

export function qrSvg(text: string) {
  const matrix = qrMatrix(text);
  const quiet = 4;
  const size = matrix.length + quiet * 2;
  const path = matrix.flatMap((row, y) => row.map((dark, x) => dark ? `M${x + quiet},${y + quiet}h1v1h-1z` : "")).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#eefbfa"/><path d="${path}" fill="#071218"/></svg>`;
}
