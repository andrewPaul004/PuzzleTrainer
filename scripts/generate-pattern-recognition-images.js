/**
 * Generate diverse test images for Pattern Recognition exercises
 * Creates procedurally-generated images with varied patterns, colors, and textures
 */

const fs = require('fs');
const path = require('path');

// Simple image generator using data URLs
function generateTestImage(width, height, pattern) {
  // Create a simple SVG with patterns
  let svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;

  switch(pattern.type) {
    case 'landscape':
      // Sky gradient + ground
      svg += `<defs>
        <linearGradient id="sky-${pattern.id}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:${pattern.skyTop};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${pattern.skyBottom};stop-opacity:1" />
        </linearGradient>
      </defs>`;
      svg += `<rect width="${width}" height="${height * 0.6}" fill="url(#sky-${pattern.id})" />`;
      svg += `<rect y="${height * 0.6}" width="${width}" height="${height * 0.4}" fill="${pattern.ground}" />`;
      // Add some "trees" or elements
      for (let i = 0; i < 5; i++) {
        const x = (width / 6) * (i + 1);
        const h = 40 + Math.random() * 60;
        svg += `<rect x="${x-10}" y="${height * 0.6 - h}" width="20" height="${h}" fill="${pattern.treeColor}" rx="5"/>`;
      }
      break;

    case 'texture':
      // Grid pattern with varied spacing
      svg += `<rect width="${width}" height="${height}" fill="${pattern.bg}" />`;
      for (let x = 0; x < width; x += pattern.spacing) {
        svg += `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="${pattern.lineColor}" stroke-width="2"/>`;
      }
      for (let y = 0; y < height; y += pattern.spacing) {
        svg += `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="${pattern.lineColor}" stroke-width="2"/>`;
      }
      break;

    case 'abstract':
      // Random circles and shapes
      svg += `<rect width="${width}" height="${height}" fill="${pattern.bg}" />`;
      for (let i = 0; i < pattern.shapeCount; i++) {
        const cx = Math.random() * width;
        const cy = Math.random() * height;
        const r = 20 + Math.random() * 80;
        const color = pattern.colors[Math.floor(Math.random() * pattern.colors.length)];
        svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity="0.7"/>`;
      }
      break;

    case 'geometric':
      // Repeating geometric shapes
      svg += `<rect width="${width}" height="${height}" fill="${pattern.bg}" />`;
      const cols = 6;
      const rows = 4;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = (width / cols) * col + (width / cols) / 2;
          const y = (height / rows) * row + (height / rows) / 2;
          const size = 40;
          if ((row + col) % 2 === 0) {
            svg += `<rect x="${x - size/2}" y="${y - size/2}" width="${size}" height="${size}" fill="${pattern.color1}" />`;
          } else {
            svg += `<circle cx="${x}" cy="${y}" r="${size/2}" fill="${pattern.color2}" />`;
          }
        }
      }
      break;

    case 'nature':
      // Organic patterns
      svg += `<rect width="${width}" height="${height}" fill="${pattern.bg}" />`;
      // Add leaf-like shapes
      for (let i = 0; i < 12; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const rotation = Math.random() * 360;
        svg += `<ellipse cx="${x}" cy="${y}" rx="30" ry="60" fill="${pattern.leafColor}" opacity="0.6" transform="rotate(${rotation} ${x} ${y})"/>`;
      }
      break;
  }

  svg += '</svg>';
  return svg;
}

// Pattern definitions
const patterns = [
  // Landscapes
  { id: 1, type: 'landscape', skyTop: '#87CEEB', skyBottom: '#E0F6FF', ground: '#8B7355', treeColor: '#2D5016' },
  { id: 2, type: 'landscape', skyTop: '#FF6B6B', skyBottom: '#FFD93D', ground: '#4A4A4A', treeColor: '#1A1A1A' },
  { id: 3, type: 'landscape', skyTop: '#A8DADC', skyBottom: '#F1FAEE', ground: '#457B9D', treeColor: '#1D3557' },

  // Textures
  { id: 4, type: 'texture', bg: '#F5F5F5', lineColor: '#333333', spacing: 40 },
  { id: 5, type: 'texture', bg: '#FFF4E6', lineColor: '#8B4513', spacing: 30 },
  { id: 6, type: 'texture', bg: '#E8F4F8', lineColor: '#2C5F77', spacing: 50 },

  // Abstract
  { id: 7, type: 'abstract', bg: '#1A1A2E', colors: ['#16213E', '#0F3460', '#533483', '#E94560'], shapeCount: 8 },
  { id: 8, type: 'abstract', bg: '#FFFACD', colors: ['#FFD700', '#FFA500', '#FF6347', '#FF1493'], shapeCount: 10 },
  { id: 9, type: 'abstract', bg: '#2D2D2D', colors: ['#00FF00', '#00FFFF', '#FF00FF', '#FFFF00'], shapeCount: 12 },

  // Geometric
  { id: 10, type: 'geometric', bg: '#FFFFFF', color1: '#3498DB', color2: '#E74C3C' },
  { id: 11, type: 'geometric', bg: '#F0F0F0', color1: '#9B59B6', color2: '#F39C12' },

  // Nature
  { id: 12, type: 'nature', bg: '#F0E68C', leafColor: '#228B22' },
  { id: 13, type: 'nature', bg: '#DEB887', leafColor: '#8B4513' },
  { id: 14, type: 'nature', bg: '#B0E0E6', leafColor: '#006400' },
  { id: 15, type: 'nature', bg: '#FFE4E1', leafColor: '#CD5C5C' },
];

// Generate images
const outputDir = path.join(__dirname, '../public/images/exercises/pattern-recognition');

console.log('Generating pattern recognition test images...');

patterns.forEach((pattern, index) => {
  const svg = generateTestImage(1200, 800, pattern);
  const filename = `${pattern.type}-${String(index + 1).padStart(2, '0')}.svg`;
  const filepath = path.join(outputDir, filename);

  fs.writeFileSync(filepath, svg, 'utf8');
  console.log(`✓ Created ${filename}`);
});

console.log(`\n✅ Successfully generated ${patterns.length} test images`);
console.log(`📁 Location: public/images/exercises/pattern-recognition/`);
console.log('\nThese SVG images are procedurally generated for testing.');
console.log('Replace with real JPEG images for production use.');
