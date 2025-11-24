// server.js

import dotenv from "dotenv";
dotenv.config();

import express from "express";
import fs from "fs";
import path from "path";

import cloudinary from "./config/cloudinary.js";
import upload from "./config/multer.js";

const app = express();
app.use(express.json());

// Create uploads folder if not exists
const uploadsDir = path.join(".", "uploads");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Dynamic Folder function
function getDynamicFolder() {
    const d = new Date();
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const day = d.getDate();
    return `uploads/${year}/${month}/${day}`;
}

// Test GET route
app.get("/", (req, res) => {
    res.send("Server is running. Use POST /upload to upload images.");
});

// Upload Route
app.post("/upload", upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        console.log("File received:", req.file);
        console.log("Cloudinary credentials loaded:", process.env.CLOUD_NAME ? "OK" : "Missing");

        const filePath = req.file.path;
        const dynamicFolder = getDynamicFolder();

        const result = await cloudinary.uploader.upload(filePath, {
            folder: dynamicFolder
        });

        // Remove local file after upload
        fs.unlinkSync(filePath);

        res.json({
            success: true,
            url: result.secure_url,
            folder: result.folder
        });

    } catch (err) {
        console.error("Upload error:", err);
        res.status(500).json({ error: "Upload failed" });
    }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
