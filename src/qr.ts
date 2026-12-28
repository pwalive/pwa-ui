/* A QR code for the address of a page: bytes, error correction level M, sizes 1 to 20. ISO/IEC 18004. */

const CHECK = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];        // check bytes in each block
const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];

// Numbers of the field GF(256) with the polynomial 0x11d.
const EXP: number[] = [];
const LOG: number[] = [];
for (let i = 0, x = 1; i < 255; i += 1) { EXP[i] = x; LOG[x] = i; x = x << 1 ^ (x > 127 ? 0x11d : 0); }
const times = (a: number, b: number) => a && b ? EXP[(LOG[a]! + LOG[b]!) % 255]! : 0;

function checkBytes(data: number[], count: number): number[] {
  let rule = [1];
  for (let i = 0; i < count; i += 1) rule = [...rule, 0].map((value, at) => value ^ (at ? times(rule[at - 1]!, EXP[i]!) : 0));
  const rest: number[] = Array(count).fill(0);
  for (const byte of data) {
    const lead = byte ^ rest.shift()!;
    rest.push(0);
    rule.slice(1).forEach((value, at) => { rest[at]! ^= times(value, lead); });
  }
  return rest;
}

/** How many bits of data and checks fit, without the fixed patterns. */
function room(version: number) {
  const marks = version > 1 ? Math.floor(version / 7) + 2 : 0;
  return (16 * version + 128) * version + 64 - (marks ? (25 * marks - 10) * marks - 55 : 0) - (version > 6 ? 36 : 0);
}

/** The code as rows of dark (true) and light squares, or null when the text is too long for a code that phones read well. */
export function qrCode(words: string): boolean[][] | null {
  const bytes = [...new TextEncoder().encode(words)];
  let version = 1;
  const holds = () => (room(version) >> 3) - CHECK[version - 1]! * BLOCKS[version - 1]!;                 // bytes of data
  while (4 + (version < 10 ? 8 : 16) + bytes.length * 8 > holds() * 8) { version += 1; if (version > CHECK.length) return null; }

  // ---- the data, filled up, in blocks with their check bytes, and mixed
  const bits: number[] = [];
  const put = (value: number, length: number) => { for (let i = length - 1; i >= 0; i -= 1) bits.push(value >> i & 1); };
  put(4, 4);
  put(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((byte) => put(byte, 8));
  put(0, Math.min(4, holds() * 8 - bits.length));
  put(0, (8 - bits.length % 8) % 8);
  for (let fill = 0xec; bits.length < holds() * 8; fill ^= 0xec ^ 0x11) put(fill, 8);
  const data = Array.from({ length: bits.length / 8 }, (_, i) => Number.parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));
  const [checks, count, all] = [CHECK[version - 1]!, BLOCKS[version - 1]!, room(version) >> 3];
  const short = Math.floor(all / count) - checks;
  const blocks = Array.from({ length: count }, (_, i) => {
    const long = Math.max(0, i - (count - all % count));
    const own = data.slice(i * short + long, (i + 1) * short + long + (i >= count - all % count ? 1 : 0));
    return { own, check: checkBytes(own, checks) };
  });
  const stream: number[] = [];
  for (let i = 0; i <= short; i += 1) for (const { own } of blocks) if (i < own.length) stream.push(own[i]!);
  for (let i = 0; i < checks; i += 1) for (const { check } of blocks) stream.push(check[i]!);

  // ---- the fixed patterns
  const size = version * 4 + 17;
  const dark = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const fixed = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const set = (x: number, y: number, on: boolean) => { if (x >= 0 && y >= 0 && x < size && y < size) { dark[y]![x] = on; fixed[y]![x] = true; } };
  for (let i = 0; i < size; i += 1) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const square = (x: number, y: number, reach: number) => {
    for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) { const far = Math.max(Math.abs(dx), Math.abs(dy)); set(x + dx, y + dy, reach === 4 ? far !== 2 && far !== 4 : far !== 1); }
  };
  square(3, 3, 4); square(size - 4, 3, 4); square(3, size - 4, 4);
  if (version > 1) {
    const marks = Math.floor(version / 7) + 2;
    const step = Math.ceil((version * 4 + 4) / (marks * 2 - 2)) * 2;
    const at = [6, ...Array.from({ length: marks - 1 }, (_, i) => size - 7 - (marks - 2 - i) * step)];
    at.forEach((x, i) => at.forEach((y, j) => { if (!((!i && !j) || (!i && j === marks - 1) || (i === marks - 1 && !j))) square(x, y, 2); }));
  }
  const format = (mask: number) => {
    let rest = mask;                                                             // level M is 00
    for (let i = 0; i < 10; i += 1) rest = rest << 1 ^ (rest >> 9) * 0x537;
    const code = (mask << 10 | rest) ^ 0x5412;
    const bit = (i: number) => (code >> i & 1) === 1;
    for (let i = 0; i < 6; i += 1) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i += 1) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i += 1) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i += 1) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  };
  format(0);
  if (version > 6) {
    let rest = version;
    for (let i = 0; i < 12; i += 1) rest = rest << 1 ^ (rest >> 11) * 0x1f25;
    const code = version << 12 | rest;
    for (let i = 0; i < 18; i += 1) { const [a, b] = [size - 11 + i % 3, Math.floor(i / 3)]; set(a, b, (code >> i & 1) === 1); set(b, a, (code >> i & 1) === 1); }
  }

  // ---- the data, up and down in columns of two
  let next = 0;
  for (let right = size - 1; right > 0; right -= right === 8 ? 3 : 2) {
    const up = (right + 1 & 2) === 0;
    for (let i = 0; i < size; i += 1) for (const x of [right, right - 1]) {
      const y = up ? size - 1 - i : i;
      if (!fixed[y]![x] && next < stream.length * 8) { dark[y]![x] = (stream[next >> 3]! >> 7 - (next & 7) & 1) === 1; next += 1; }
    }
  }

  // ---- the mask that is easiest to read
  const MASKS = [(x: number, y: number) => (x + y) % 2, (_: number, y: number) => y % 2, (x: number) => x % 3, (x: number, y: number) => (x + y) % 3, (x: number, y: number) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
    (x: number, y: number) => x * y % 2 + x * y % 3, (x: number, y: number) => (x * y % 2 + x * y % 3) % 2, (x: number, y: number) => ((x + y) % 2 + x * y % 3) % 2];
  const flip = (mask: number) => dark.forEach((row, y) => row.forEach((_, x) => { if (!fixed[y]![x] && MASKS[mask]!(x, y) === 0) row[x] = !row[x]; }));
  let best = 0;
  let least = Infinity;
  for (let mask = 0; mask < 8; mask += 1) {
    flip(mask); format(mask);
    const points = trouble(dark);
    if (points < least) { least = points; best = mask; }
    flip(mask);
  }
  flip(best); format(best);
  return dark;
}

/** Points for what confuses a camera: long lines, big squares, shapes like the three corners, too much of one color. */
function trouble(dark: boolean[][]) {
  const size = dark.length;
  let points = 0;
  let count = 0;
  for (const turned of [false, true]) {
    for (let a = 0; a < size; a += 1) {
      let line = '';
      for (let b = 0; b < size; b += 1) line += (turned ? dark[b]![a] : dark[a]![b]) ? '1' : '0';
      for (const [run] of line.matchAll(/0{5,}|1{5,}/g)) points += run.length - 2;
      points += [...line.matchAll(/(?=10111010000|00001011101)/g)].length * 40;
      if (!turned) count += line.replaceAll('0', '').length;
    }
  }
  for (let y = 1; y < size; y += 1) for (let x = 1; x < size; x += 1) if (dark[y]![x] === dark[y]![x - 1] && dark[y]![x] === dark[y - 1]![x] && dark[y]![x] === dark[y - 1]![x - 1]) points += 3;
  return points + Math.floor(Math.abs(count * 20 / (size * size) - 10)) * 10;
}

/** The same as an SVG picture with its quiet white edge. Always dark on white, or cameras do not see it. */
export function qrPicture(code: boolean[][], label: string) {
  const path = code.map((row, y) => [...row.map((on) => on ? '1' : '0').join('').matchAll(/1+/g)].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`).join('')).join('');
  return `<svg viewBox="-4 -4 ${code.length + 8} ${code.length + 8}" role="img" aria-label="${label}" shape-rendering="crispEdges"><path fill="#0b1020" d="${path}"/></svg>`;
}
