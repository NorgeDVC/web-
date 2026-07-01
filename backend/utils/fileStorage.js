const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');

// Asegurar que la carpeta data existe
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const readJSON = (filename) => {
  const filePath = path.join(dataDir, filename);
  if (!fs.existsSync(filePath)) {
    // Si no existe, creamos un archivo con un array vacío
    writeJSON(filename, []);
    return [];
  }
  const data = fs.readFileSync(filePath, 'utf8');
  // Si el archivo está vacío, devolvemos array vacío
  if (!data || data.trim() === '') {
    writeJSON(filename, []);
    return [];
  }
  try {
    return JSON.parse(data);
  } catch (error) {
    // Si el JSON es inválido, reiniciamos el archivo con array vacío
    console.warn(`Archivo ${filename} corrupto, reiniciando...`);
    writeJSON(filename, []);
    return [];
  }
};

const writeJSON = (filename, data) => {
  const filePath = path.join(dataDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

module.exports = { readJSON, writeJSON };
