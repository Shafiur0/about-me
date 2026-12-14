// Run with Node and sharp from the portfolio root after changing photo-knot.json.
// Only thumbnail copies go into the GPU texture. The viewer uses the originals.
const sharp = require('sharp');
const photos = require('../assets/photo-knot.json');
const side = 256;
async function pack() {
  if (!photos.length || photos.length > 64 || new Set(photos.map(p => p.src)).size !== photos.length) {
    throw Error('Expected 1–64 distinct photos');
  }
  const tiles = [];
  for (const [i, {src, position = 'centre'}] of photos.entries()) {
    const input = await sharp(src).rotate().resize(side, side, {fit: 'cover', position}).png().toBuffer();
    tiles.push({input, left: (i % 8) * side, top: Math.floor(i / 8) * side});
  }
  const output = await sharp({create: {width: 8 * side, height: 8 * side, channels: 3, background: '#0d1321'}})
    .composite(tiles).webp({quality: 87, effort: 5}).toFile('assets/photo-knot.webp');
  console.log(photos.length, 'frames,', output.size, 'bytes');
}
pack().catch(error => { console.error(error); process.exitCode = 1; });
