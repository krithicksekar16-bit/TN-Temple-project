const fs = require('fs');
let c = fs.readFileSync('./src/lib/templeData.js', 'utf8');

c = c.replace(/\/dindigul_palani_murugan\.jpg/g, '/kurinji_andavar_kodaikanal.jpg');

// Replace cuddalore-pataleeswarar thumbnail and galleryImages
c = c.replace(
  /id:\s*["']cuddalore-pataleeswarar["'][\s\S]*?thumbnail:\s*["']\/cuddalore_nataraja\.jpg["'][\s\S]*?galleryImages:\s*\[\s*["']\/cuddalore_nataraja\.jpg["']\s*\]/,
  (match) => match.replace(/\/cuddalore_nataraja\.jpg/g, '/cuddalore_padaleeswarar.jpg')
);

fs.writeFileSync('./src/lib/templeData.js', c, 'utf8');
console.log('Update finished successfully.');
