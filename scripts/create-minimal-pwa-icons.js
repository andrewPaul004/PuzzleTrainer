/**
 * Create minimal valid PNG icons for PWA
 * These are 1x1 transparent PNGs that are valid but should be replaced
 * with proper artwork before production deployment
 */

const fs = require('fs');
const path = require('path');

// Minimal valid 1x1 transparent PNG (base64 encoded)
const minimalPNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64'
);

const iconsDir = path.join(process.cwd(), 'public', 'icons');

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Create placeholder icons
fs.writeFileSync(path.join(iconsDir, 'icon-192x192.png'), minimalPNG);
fs.writeFileSync(path.join(iconsDir, 'icon-512x512.png'), minimalPNG);

console.log('✓ Created placeholder PWA icons');
console.log('  - public/icons/icon-192x192.png');
console.log('  - public/icons/icon-512x512.png');
console.log('\n⚠️  These are 1x1 placeholder PNGs');
console.log('📝 TODO: Replace with actual 192x192 and 512x512 branded icons before production');
console.log('   Use the SVG template at public/icons/icon.svg as a reference');
