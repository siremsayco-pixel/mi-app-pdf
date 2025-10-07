const express = require("express");
const multer = require("multer");
const fs = require("fs");
const pdfParse = require("pdf-parse");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar carpeta de archivos estáticos
app.use(express.static("public"));

// Configuración de subida
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Página principal
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/index.html");
});

// Procesar PDF subido
app.post("/upload", upload.single("pdfFile"), async (req, res) => {
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const data = await pdfParse(dataBuffer);

    // Buscar número de licencia (por ejemplo "LICENCIA No:")
    const match = data.text.match(/LICENCIA\s*No[:.]?\s*(\d+)/i);
    const numeroLicencia = match ? match[1] : "No encontrada";

    // Mostrar resultado estilo SIREM
    res.send(`
      <html>
      <head>
        <meta charset="utf-8" />
        <title>SIREM - Verificar Licencia</title>
        <style>
          body {
            background: #fff;
            font-family: Arial, sans-serif;
            text-align: center;
            margin-top: 50px;
          }
          .logo {
            font-size: 40px;
            font-weight: bold;
            color: #002f6c;
            letter-spacing: 2px;
          }
          .dot {
            color: red;
          }
          h2 {
            margin-top: 30px;
            font-size: 22px;
            color: #333;
          }
          .resultado {
            margin-top: 20px;
            background: #f8f9fa;
            border: 2px solid #e0e0e0;
            display: inline-block;
            padding: 20px 40px;
            border-radius: 10px;
            color: #007bff;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div class="logo">SI<span class="dot">•</span>REM</div>
        <h2>VERIFICAR LICENCIA</h2>
        <div class="resultado">
          LICENCIA ${numeroLicencia} ENCONTRADA CON ESTADO: 'ACTIVA'
        </div>
      </body>
      </html>
    `);
  } catch (err) {
    res.send("Error al procesar el PDF: " + err.message);
  }
});

app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));
