const express = require("express");
const multer = require("multer");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const pdfParse = require("pdf-parse");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para archivos estáticos (HTML, CSS)
app.use(express.static("public"));

// Configuración de almacenamiento para los PDFs subidos
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, uuidv4() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Ruta para subir y procesar PDF
app.post("/upload", upload.single("pdf"), async (req, res) => {
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const data = await pdfParse(dataBuffer);

    // Enviar texto extraído al cliente
    res.json({ text: data.text });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error procesando el PDF" });
  }
});

// Iniciar servidor
app.listen(PORT, () => console.log(`Servidor iniciado en http://localhost:${PORT}`));
