// Create minimal placeholder audio files for testing
// These are valid but silent MP3 files

const fs = require('fs');
const path = require('path');

const audioDir = path.join(__dirname, '..', 'public', 'audio');

// Ensure directory exists
if (!fs.existsSync(audioDir)) {
  fs.mkdirSync(audioDir, { recursive: true });
}

// Minimal valid MP3 file (ID3v2 header + silent MPEG frame)
// This is a valid MP3 structure that browsers can play (silent audio)
const minimalMP3 = Buffer.from([
  // ID3v2 header
  0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  // MPEG frame header (Layer III, 44.1kHz, 128kbps)
  0xFF, 0xFB, 0x90, 0x00,
  // Frame data (silent)
  ...Array(100).fill(0x00)
]);

// Create both audio files
fs.writeFileSync(path.join(audioDir, 'correct.mp3'), minimalMP3);
fs.writeFileSync(path.join(audioDir, 'incorrect.mp3'), minimalMP3);

console.log('Placeholder audio files created successfully:');
console.log('  - public/audio/correct.mp3');
console.log('  - public/audio/incorrect.mp3');
