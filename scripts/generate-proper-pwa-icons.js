/**
 * Generate proper PWA icons with correct dimensions
 * Creates 192x192 and 512x512 PNG images with violet theme color
 */

const fs = require('fs');
const path = require('path');

/**
 * Create a PNG file with specified dimensions and color
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @param {object} color - RGB color {r, g, b}
 * @returns {Buffer} PNG file buffer
 */
function createPNG(width, height, color = { r: 139, g: 92, b: 246 }) {
  // PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk (image header)
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);      // Width
  ihdrData.writeUInt32BE(height, 4);     // Height
  ihdrData.writeUInt8(8, 8);             // Bit depth
  ihdrData.writeUInt8(2, 9);             // Color type (2 = RGB)
  ihdrData.writeUInt8(0, 10);            // Compression method
  ihdrData.writeUInt8(0, 11);            // Filter method
  ihdrData.writeUInt8(0, 12);            // Interlace method

  const ihdr = createChunk('IHDR', ihdrData);

  // IDAT chunk (image data) - simple uncompressed solid color
  // For simplicity, create a small compressed image data
  const pixelData = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 3);
    pixelData.writeUInt8(0, rowStart); // Filter type: None

    for (let x = 0; x < width; x++) {
      const pixelStart = rowStart + 1 + x * 3;
      pixelData.writeUInt8(color.r, pixelStart);     // Red
      pixelData.writeUInt8(color.g, pixelStart + 1); // Green
      pixelData.writeUInt8(color.b, pixelStart + 2); // Blue
    }
  }

  // Compress using zlib (simple deflate)
  const zlib = require('zlib');
  const compressed = zlib.deflateSync(pixelData, { level: 9 });
  const idat = createChunk('IDAT', compressed);

  // IEND chunk (image end)
  const iend = createChunk('IEND', Buffer.alloc(0));

  // Combine all chunks
  return Buffer.concat([signature, ihdr, idat, iend]);
}

/**
 * Create a PNG chunk
 * @param {string} type - Chunk type (4 characters)
 * @param {Buffer} data - Chunk data
 * @returns {Buffer} Complete chunk with length and CRC
 */
function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);

  const typeBuffer = Buffer.from(type, 'ascii');
  const crc = calculateCRC(Buffer.concat([typeBuffer, data]));
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc, 0);

  return Buffer.concat([length, typeBuffer, data, crcBuffer]);
}

/**
 * Calculate CRC32 checksum
 * @param {Buffer} buffer - Data to checksum
 * @returns {number} CRC32 value
 */
function calculateCRC(buffer) {
  let crc = 0xFFFFFFFF;

  for (let i = 0; i < buffer.length; i++) {
    const byte = buffer[i];
    crc ^= byte;

    for (let j = 0; j < 8; j++) {
      if (crc & 1) {
        crc = (crc >>> 1) ^ 0xEDB88320;
      } else {
        crc = crc >>> 1;
      }
    }
  }

  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// Main execution
const iconsDir = path.join(process.cwd(), 'public', 'icons');

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Violet theme color (#8b5cf6)
const violetColor = { r: 139, g: 92, b: 246 };

console.log('🎨 Generating proper PWA icons with violet theme color...\n');

// Generate 192x192 icon
console.log('📦 Creating 192x192 icon...');
const icon192 = createPNG(192, 192, violetColor);
fs.writeFileSync(path.join(iconsDir, 'icon-192x192.png'), icon192);
console.log(`✓ Created: public/icons/icon-192x192.png (${icon192.length} bytes)`);

// Generate 512x512 icon
console.log('📦 Creating 512x512 icon...');
const icon512 = createPNG(512, 512, violetColor);
fs.writeFileSync(path.join(iconsDir, 'icon-512x512.png'), icon512);
console.log(`✓ Created: public/icons/icon-512x512.png (${icon512.length} bytes)`);

console.log('\n✅ PWA icons generated successfully!');
console.log('   Color: Violet (#8b5cf6)');
console.log('   Sizes: 192x192, 512x512');
console.log('\n📝 Note: These are solid color icons. For production, consider:');
console.log('   - Adding puzzle piece graphics');
console.log('   - Using the SVG template at public/icons/icon.svg');
console.log('   - Creating maskable icons with safe zones');
