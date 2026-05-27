import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import { errorHandler } from './middleware/errorMiddleware.js';

// cloudinary setup
import cloudinary from 'cloudinary';
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

// routes
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';

// ES module dirname fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// connect db
connectDB();

const app = express();

// middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// serve uploads folder
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'))
);

// routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

// health route
app.get('/', (req, res) => {
  res.json({
    message: 'CampusCart AI backend is running!'
  });
});

// error middleware
app.use(errorHandler);

// start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});