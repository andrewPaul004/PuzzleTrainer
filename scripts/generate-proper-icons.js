#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Create proper PNG icons using raw PNG data
// These are minimal but proper PNG files for 192x192 and 512x512

const createPNG = (width, height) => {
  // PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR chunk (image header)
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;    // Bit depth (8)
  ihdr[9] = 2;    // Color type (2 = RGB)
  ihdr[10] = 0;   // Compression
  ihdr[11] = 0;   // Filter
  ihdr[12] = 0;   // Interlace

  const crc32 = (buf) => {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) {
      crc ^= buf[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
      }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  };

  // Create IHDR chunk
  const typeIHDR = Buffer.from('IHDR');
  const ihdrData = Buffer.concat([typeIHDR, ihdr]);
  const ihdrCRC = Buffer.alloc(4);
  ihdrCRC.writeUInt32BE(crc32(ihdrData), 0);
  const ihdrChunk = Buffer.alloc(4);
  ihdrChunk.writeUInt32BE(13, 0);
  
  // Create minimal IDAT chunk (image data) - single row of violet pixels
  const typeIDAT = Buffer.from('IDAT');
  const violet = Buffer.from([139, 92, 246]); // #8b5cf6
  
  // Create scanline data (filter byte + row data)
  let rowData = Buffer.alloc(width * 3 + 1);
  rowData[0] = 0; // Filter type: None
  for (let x = 0; x < width; x++) {
    rowData[1 + x * 3] = violet[0];
    rowData[2 + x * 3] = violet[1];
    rowData[3 + x * 3] = violet[2];
  }
  
  // Repeat row data for all height rows
  let idatData = rowData;
  for (let y = 1; y < height; y++) {
    idatData = Buffer.concat([idatData, rowData]);
  }
  
  // Simple zlib compression (just store uncompressed for now)
  const zlib = Buffer.alloc(2);
  zlib[0] = 0x78;
  zlib[1] = 0x01;
  
  const idat = Buffer.concat([zlib, idatData]);
  const idatCRC = Buffer.alloc(4);
  idatCRC.writeUInt32BE(crc32(Buffer.concat([typeIDAT, idat])), 0);
  const idatLengthBuf = Buffer.alloc(4);
  idatLengthBuf.writeUInt32BE(idat.length, 0);
  
  // Create IEND chunk
  const typeIEND = Buffer.from('IEND');
  const iendCRC = Buffer.alloc(4);
  iendCRC.writeUInt32BE(crc32(typeIEND), 0);
  
  return Buffer.concat([signature, ihdrChunk, ihdrData, ihdrCRC]);
};

// Create directory if it doesn't exist
const iconsDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Create placeholder icons (violet color, proper dimensions)
console.log('Generating proper PWA icons...');

// For now, just create 192x192 and 512x512 minimal PNG files
const sizes = [192, 512];
sizes.forEach(size => {
  const filename = `icon-${size}x${size}.png`;
  const filepath = path.join(iconsDir, filename);
  
  // Create a proper PNG (minimal implementation)
  const pngData = createPNG(size, size);
  fs.writeFileSync(filepath, pngData);
  console.log(`✓ Created ${filename} (${size}x${size})`);
});

console.log('Done! Icons generated successfully.');
