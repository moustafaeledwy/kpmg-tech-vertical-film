import { renderFilm, collectTexts, setAssets, DUR, EVENTS, MUSIC } from './film.js';

const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['500', '600', '700', '800'].map(w => document.fonts.load(`${w} 40px Inter`)));

// KPMG mark: one path from the public-domain SVG (assets/kpmg-blue-2024.svg)
const svg = await (await fetch('assets/kpmg-blue-2024.svg')).text();
const d = svg.match(/<path[^>]*\sd="([^"]+)"/)[1];
const vb = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);

// alliance logos, converted to one ink colour (assets/alliances/*.png)
const list = await (await fetch('assets/alliances.json')).json();
const logos = await Promise.all(list.map(o => new Promise((res, rej) => {
  const im = new Image(); im.onload = () => res({ ...o, im }); im.onerror = rej; im.src = o.file;
})));

// optional: the vertical lead's photo for the end card (assets/lead.jpg)
const photo = await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'assets/lead.jpg'; });
setAssets({ kpmg: { path: new Path2D(d), vb }, logos, photo });
window.DUR = DUR;
window.EV = EVENTS;
window.MUSIC = MUSIC;
window.render = t => renderFilm(g, t);
const off = new OffscreenCanvas(1920, 1080).getContext('2d');
window.TEXTS = t => collectTexts(off, t);
window.READY = true;
