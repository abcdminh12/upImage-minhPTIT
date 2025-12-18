require("dotenv").config();
const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const cors = require("cors");
const streamifier = require("streamifier");
const path = require("path"); // Thêm cái này để xử lý đường dẫn

const app = express();

// SỬA 1: Dùng Port do Render cấp, nếu không có mới dùng 3000
const port = process.env.PORT || 3000;

app.use(cors());

// SỬA 2: Bảo Server phục vụ các file trong thư mục "public"
app.use(express.static("public"));

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });

  const uploadStream = cloudinary.uploader.upload_stream(
    { folder: "upload_master", resource_type: "auto" },
    (error, result) => {
      if (error) return res.status(500).json({ error: "Error uploading" });
      res.json({
        success: true,
        view: result.secure_url,
        direct: result.secure_url,
        fileName: req.file.originalname,
      });
    }
  );
  streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
});

// SỬA 3: Nếu ai vào đường dẫn gốc /, trả về file index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log(`Server đang chạy tại port ${port}`);
});
