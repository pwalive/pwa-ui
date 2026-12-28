/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  closeDialog,
  dialogCss,
  dialogHtml,
  openDialog
} from "./chunk-GH5UUJ6J.js";
import {
  PwaElement,
  define,
  esc,
  icon
} from "./chunk-V7Y6GA67.js";
import {
  detectDevice
} from "./chunk-QVWCE453.js";

// src/qr.ts
var CHECK = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
var BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
var EXP = [];
var LOG = [];
for (let i = 0, x = 1; i < 255; i += 1) {
  EXP[i] = x;
  LOG[x] = i;
  x = x << 1 ^ (x > 127 ? 285 : 0);
}
var times = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
function checkBytes(data, count) {
  let rule = [1];
  for (let i = 0; i < count; i += 1) rule = [...rule, 0].map((value, at) => value ^ (at ? times(rule[at - 1], EXP[i]) : 0));
  const rest = Array(count).fill(0);
  for (const byte of data) {
    const lead = byte ^ rest.shift();
    rest.push(0);
    rule.slice(1).forEach((value, at) => {
      rest[at] ^= times(value, lead);
    });
  }
  return rest;
}
function room(version) {
  const marks = version > 1 ? Math.floor(version / 7) + 2 : 0;
  return (16 * version + 128) * version + 64 - (marks ? (25 * marks - 10) * marks - 55 : 0) - (version > 6 ? 36 : 0);
}
function qrCode(words) {
  const bytes = [...new TextEncoder().encode(words)];
  let version = 1;
  const holds = () => (room(version) >> 3) - CHECK[version - 1] * BLOCKS[version - 1];
  while (4 + (version < 10 ? 8 : 16) + bytes.length * 8 > holds() * 8) {
    version += 1;
    if (version > CHECK.length) return null;
  }
  const bits = [];
  const put = (value, length) => {
    for (let i = length - 1; i >= 0; i -= 1) bits.push(value >> i & 1);
  };
  put(4, 4);
  put(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((byte) => put(byte, 8));
  put(0, Math.min(4, holds() * 8 - bits.length));
  put(0, (8 - bits.length % 8) % 8);
  for (let fill = 236; bits.length < holds() * 8; fill ^= 236 ^ 17) put(fill, 8);
  const data = Array.from({ length: bits.length / 8 }, (_, i) => Number.parseInt(bits.slice(i * 8, i * 8 + 8).join(""), 2));
  const [checks, count, all] = [CHECK[version - 1], BLOCKS[version - 1], room(version) >> 3];
  const short = Math.floor(all / count) - checks;
  const blocks = Array.from({ length: count }, (_, i) => {
    const long = Math.max(0, i - (count - all % count));
    const own = data.slice(i * short + long, (i + 1) * short + long + (i >= count - all % count ? 1 : 0));
    return { own, check: checkBytes(own, checks) };
  });
  const stream = [];
  for (let i = 0; i <= short; i += 1) for (const { own } of blocks) if (i < own.length) stream.push(own[i]);
  for (let i = 0; i < checks; i += 1) for (const { check } of blocks) stream.push(check[i]);
  const size = version * 4 + 17;
  const dark = Array.from({ length: size }, () => Array(size).fill(false));
  const fixed = Array.from({ length: size }, () => Array(size).fill(false));
  const set = (x, y, on) => {
    if (x >= 0 && y >= 0 && x < size && y < size) {
      dark[y][x] = on;
      fixed[y][x] = true;
    }
  };
  for (let i = 0; i < size; i += 1) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  const square = (x, y, reach) => {
    for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) {
      const far = Math.max(Math.abs(dx), Math.abs(dy));
      set(x + dx, y + dy, reach === 4 ? far !== 2 && far !== 4 : far !== 1);
    }
  };
  square(3, 3, 4);
  square(size - 4, 3, 4);
  square(3, size - 4, 4);
  if (version > 1) {
    const marks = Math.floor(version / 7) + 2;
    const step = Math.ceil((version * 4 + 4) / (marks * 2 - 2)) * 2;
    const at = [6, ...Array.from({ length: marks - 1 }, (_, i) => size - 7 - (marks - 2 - i) * step)];
    at.forEach((x, i) => at.forEach((y, j) => {
      if (!(!i && !j || !i && j === marks - 1 || i === marks - 1 && !j)) square(x, y, 2);
    }));
  }
  const format = (mask) => {
    let rest = mask;
    for (let i = 0; i < 10; i += 1) rest = rest << 1 ^ (rest >> 9) * 1335;
    const code = (mask << 10 | rest) ^ 21522;
    const bit = (i) => (code >> i & 1) === 1;
    for (let i = 0; i < 6; i += 1) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i += 1) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i += 1) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i += 1) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  };
  format(0);
  if (version > 6) {
    let rest = version;
    for (let i = 0; i < 12; i += 1) rest = rest << 1 ^ (rest >> 11) * 7973;
    const code = version << 12 | rest;
    for (let i = 0; i < 18; i += 1) {
      const [a, b] = [size - 11 + i % 3, Math.floor(i / 3)];
      set(a, b, (code >> i & 1) === 1);
      set(b, a, (code >> i & 1) === 1);
    }
  }
  let next = 0;
  for (let right = size - 1; right > 0; right -= right === 8 ? 3 : 2) {
    const up = (right + 1 & 2) === 0;
    for (let i = 0; i < size; i += 1) for (const x of [right, right - 1]) {
      const y = up ? size - 1 - i : i;
      if (!fixed[y][x] && next < stream.length * 8) {
        dark[y][x] = (stream[next >> 3] >> 7 - (next & 7) & 1) === 1;
        next += 1;
      }
    }
  }
  const MASKS = [
    (x, y) => (x + y) % 2,
    (_, y) => y % 2,
    (x) => x % 3,
    (x, y) => (x + y) % 3,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
    (x, y) => x * y % 2 + x * y % 3,
    (x, y) => (x * y % 2 + x * y % 3) % 2,
    (x, y) => ((x + y) % 2 + x * y % 3) % 2
  ];
  const flip = (mask) => dark.forEach((row, y) => row.forEach((_, x) => {
    if (!fixed[y][x] && MASKS[mask](x, y) === 0) row[x] = !row[x];
  }));
  let best = 0;
  let least = Infinity;
  for (let mask = 0; mask < 8; mask += 1) {
    flip(mask);
    format(mask);
    const points = trouble(dark);
    if (points < least) {
      least = points;
      best = mask;
    }
    flip(mask);
  }
  flip(best);
  format(best);
  return dark;
}
function trouble(dark) {
  const size = dark.length;
  let points = 0;
  let count = 0;
  for (const turned of [false, true]) {
    for (let a = 0; a < size; a += 1) {
      let line = "";
      for (let b = 0; b < size; b += 1) line += (turned ? dark[b][a] : dark[a][b]) ? "1" : "0";
      for (const [run] of line.matchAll(/0{5,}|1{5,}/g)) points += run.length - 2;
      points += [...line.matchAll(/(?=10111010000|00001011101)/g)].length * 40;
      if (!turned) count += line.replaceAll("0", "").length;
    }
  }
  for (let y = 1; y < size; y += 1) for (let x = 1; x < size; x += 1) if (dark[y][x] === dark[y][x - 1] && dark[y][x] === dark[y - 1][x] && dark[y][x] === dark[y - 1][x - 1]) points += 3;
  return points + Math.floor(Math.abs(count * 20 / (size * size) - 10)) * 10;
}
function qrPicture(code, label) {
  const path = code.map((row, y) => [...row.map((on) => on ? "1" : "0").join("").matchAll(/1+/g)].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`).join("")).join("");
  return `<svg viewBox="-4 -4 ${code.length + 8} ${code.length + 8}" role="img" aria-label="${label}" shape-rendering="crispEdges"><path fill="#0b1020" d="${path}"/></svg>`;
}

// src/elements/phone-link.ts
var PhoneLink = class extends PwaElement {
  static css = `${dialogCss}:host{display:inline-block}:host([inline]){display:block}
.code{flex:none;width:min(248px,100%);margin:18px auto 0;border-radius:18px;background:#fff;border:1px solid var(--_line);overflow:hidden}.code svg{display:block;width:100%;height:auto}
.window{text-align:center}.window h2{font-size:21px;padding-inline:36px}.window p{margin-top:8px}.address{font-size:14px;color:var(--_text);font-weight:600}.window .row{justify-content:center;margin-top:18px}
.box{display:flex;flex-wrap:wrap;align-items:center;gap:18px;padding:18px}.box .code{width:148px;margin:0;border-radius:12px}.box>div:last-child{flex:1 1 190px;min-width:0}.box p{margin-top:4px}.box .row{margin-top:12px}`;
  static observedAttributes = ["url", "heading", "text", "label", "quiet", "inline", "manual", "always", "theme"];
  open = false;
  again = () => this.update();
  connected() {
    addEventListener("popstate", this.again);
    window.navigation?.addEventListener("currententrychange", this.again);
  }
  disconnected() {
    removeEventListener("popstate", this.again);
    window.navigation?.removeEventListener("currententrychange", this.again);
  }
  /** Opens the window with the code. */
  show() {
    this.open = true;
    this.update();
    this.send("phone-shown");
  }
  hide() {
    closeDialog(this.root);
  }
  get address() {
    return new URL(this.getAttribute("url") || location.href, location.href).href;
  }
  picture() {
    const code = qrCode(this.address);
    return code ? `<div class="code">${qrPicture(code, this.t("phone_code", { address: this.short }))}</div>` : "";
  }
  get short() {
    const { host, pathname } = new URL(this.address);
    return host + (pathname === "/" ? "" : pathname);
  }
  html() {
    const { os } = detectDevice();
    if ((os === "ios" || os === "android") && !this.hasAttribute("always") && !this.open) return "";
    const title = this.word("heading", "phone_title");
    const words = this.word("text", "phone_text");
    const copy = `<button type="button" class="b quiet" data-do="copy">${icon("link")}<span aria-live="polite">${this.t("open_copy")}</span></button>`;
    if (this.hasAttribute("inline")) return `<section class="card box">${this.picture()}<div><h2>${title}</h2><p>${words}</p><div class="row">${copy}</div></div></section>`;
    const button = this.hasAttribute("manual") ? "" : `<button type="button" class="b${this.hasAttribute("quiet") ? " quiet" : ""}" data-do="show">${icon("phone")}${this.word("label", "phone_title")}</button>`;
    return button + (this.open ? dialogHtml(`<div class="window"><h2>${title}</h2><p>${words}</p>${this.picture()}<p class="address">${esc(this.short)}</p><div class="row">${copy}</div></div>`, { close: this.t("close"), name: title }) : "");
  }
  drawn() {
    if (this.open) openDialog(this.root, () => {
      this.open = false;
      this.update();
      this.send("closed");
    });
  }
  async act(name, button) {
    if (name === "show") {
      this.show();
      return;
    }
    if (name === "close") {
      this.hide();
      return;
    }
    let done = false;
    try {
      await navigator.clipboard.writeText(this.address);
      done = true;
    } catch {
    }
    button.querySelector("span").textContent = this.plain(done ? "copied" : "copy_failed");
  }
};
define("pwa-phone-link", PhoneLink);

export {
  PhoneLink
};
