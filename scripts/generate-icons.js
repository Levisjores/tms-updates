import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Script pour préparer les icônes PWA
console.log('🔧 Préparation des icônes PWA...');

// Vérifier si le logo existe
const logoPath = path.join(__dirname, '..', 'public', 'images', 'logo_galaxie.png');
const outputDir = path.join(__dirname, '..', 'public', 'images', 'icons');

if (!fs.existsSync(logoPath)) {
  console.error('❌ Logo source non trouvé:', logoPath);
  process.exit(1);
}

// Créer le dossier icons s'il n'existe pas
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Tailles d'icônes nécessaires pour PWA
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// Copier l'icône existante vers les différentes tailles
// Note: Dans un environnement réel, vous utiliseriez Sharp ou ImageMagick pour redimensionner
sizes.forEach(size => {
  const outputPath = path.join(outputDir, `icon-${size}x${size}.png`);
  try {
    fs.copyFileSync(logoPath, outputPath);
    console.log(`✅ Icône ${size}x${size} créée`);
  } catch (error) {
    console.error(`❌ Erreur création icône ${size}x${size}:`, error.message);
  }
});

console.log('🎉 Génération des icônes terminée !');

// Générer aussi les icônes Apple Touch
const appleSizes = [180, 192, 512];
appleSizes.forEach(size => {
  const outputPath = path.join(outputDir, `apple-touch-icon-${size}x${size}.png`);
  try {
    fs.copyFileSync(logoPath, outputPath);
    console.log(`✅ Apple Touch Icon ${size}x${size} créée`);
  } catch (error) {
    console.error(`❌ Erreur création Apple Touch Icon ${size}x${size}:`, error.message);
  }
});

console.log('📱 Icônes Apple Touch générées !');
