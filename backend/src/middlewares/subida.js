const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const PERMITIDOS = ['.png', '.jpg', '.jpeg', '.pdf', '.txt', '.doc', '.docx', '.xls', '.xlsx'];

module.exports = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '..', '..', 'uploads'),
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (PERMITIDOS.includes(ext)) return cb(null, true);
    const e = new Error('Tipo de archivo no permitido'); e.status = 400; cb(e);
  },
}).single('archivo');