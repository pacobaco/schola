import sharp from "sharp";
import fs from "node:fs";
const crest = (id) => `
<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dc9a"/><stop offset=".5" stop-color="#c9a24a"/><stop offset="1" stop-color="#8d6a2f"/></linearGradient></defs>
<circle cx="60" cy="60" r="57" fill="#3a0b12" stroke="url(#g${id})" stroke-width="3"/>
<circle cx="60" cy="60" r="50" fill="none" stroke="url(#g${id})" stroke-width="1" stroke-dasharray="1.5 3.2"/>
<g stroke="#c9a24a" stroke-width="1.3"><line x1="26" y1="44" x2="94" y2="44"/><line x1="26" y1="52" x2="94" y2="52"/><line x1="26" y1="60" x2="94" y2="60"/><line x1="26" y1="68" x2="94" y2="68"/></g>
<rect x="51" y="50" width="18" height="18" fill="none" stroke="url(#g${id})" stroke-width="4"/>
<path d="M69 50 V30 L80 25" fill="none" stroke="url(#g${id})" stroke-width="4" stroke-linejoin="round"/>
<path d="M40 90 L60 98 L80 90" fill="none" stroke="url(#g${id})" stroke-width="2" stroke-linecap="round"/>
<path d="M60 14 l3 6 -3 6 -3 -6z" fill="url(#g${id})"/>`;
fs.writeFileSync("public/crest.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${crest("a")}</svg>`);
fs.writeFileSync("app/icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${crest("b")}</svg>`);
const png = (size, out) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${crest("c")}</svg>`), { density: 600 }).resize(size, size).png().toFile(out);
await png(180, "app/apple-icon.png");
await png(512, "app/icon.png");
await png(32, "/tmp/fav32.png");
// favicon.ico (png-embedded)
const p32 = fs.readFileSync("/tmp/fav32.png");
const hdr = Buffer.alloc(22); hdr.writeUInt16LE(0,0); hdr.writeUInt16LE(1,2); hdr.writeUInt16LE(1,4);
hdr[6]=32; hdr[7]=32; hdr.writeUInt16LE(1,10); hdr.writeUInt16LE(32,12); hdr.writeUInt32LE(p32.length,14); hdr.writeUInt32LE(22,18);
fs.writeFileSync("app/favicon.ico", Buffer.concat([hdr,p32]));
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="bg" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#5b1420"/><stop offset=".7" stop-color="#2a0a10"/><stop offset="1" stop-color="#14060a"/></radialGradient>
<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8e7b0"/><stop offset=".6" stop-color="#c9a24a"/><stop offset="1" stop-color="#8d6a2f"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#bg)"/>
<rect x="24" y="24" width="1152" height="582" fill="none" stroke="#c9a24a" stroke-width="2"/>
<rect x="36" y="36" width="1128" height="558" fill="none" stroke="#c9a24a" stroke-opacity=".5" stroke-width="1"/>
<g transform="translate(480,50) scale(1.95)">${crest("o")}</g>
<text x="600" y="400" text-anchor="middle" font-family="Cormorant Garamond" font-weight="600" font-size="150" fill="url(#t)">Schola Saga</text>
<text x="600" y="458" text-anchor="middle" font-family="Cormorant Garamond" font-style="italic" font-size="38" fill="#c9a24a">Discite cantando — learn by singing</text>
<line x1="300" y1="490" x2="900" y2="490" stroke="#c9a24a" stroke-opacity=".6"/>
<text x="600" y="535" text-anchor="middle" font-family="Cormorant Garamond" font-weight="600" font-size="30" letter-spacing="6" fill="#f4ead4">THE SAGA DOG LABS SCHOOL OF MUSIC</text>
<text x="600" y="572" text-anchor="middle" font-family="Cormorant Garamond" font-size="24" letter-spacing="3" fill="#b9a98a">schola.sagadoglabs.com</text>
</svg>`;
await sharp(Buffer.from(og)).jpeg({ quality: 90 }).toFile("public/og.jpg");
