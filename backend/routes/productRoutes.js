import express from 'express';
import asyncHandler from 'express-async-handler';
import multer from 'multer';
import cloudinary from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import path from 'path';

import { protect } from '../middleware/authMiddleware.js';

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  toggleWishlist,
  getMyProducts
} from '../controllers/productController.js';

const router = express.Router();

// cloudinary config
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// use cloudinary storage if credentials exist, else local
let upload;

if (process.env.CLOUDINARY_CLOUD_NAME) {

  const storage = new CloudinaryStorage({
    cloudinary: cloudinary.v2,
    params: {
      folder: 'campuscart',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp']
    }
  });

  upload = multer({
    storage,
    limits: { files: 5 }
  });

} else {

  // fallback local storage
  const localStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'uploads/');
    },

    filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${file.originalname}`);
    }
  });

  upload = multer({
    storage: localStorage,
    limits: { files: 5 }
  });
}

router.get(
  '/my',
  protect,
  asyncHandler(getMyProducts)
);

router.post(
  '/wishlist/:id',
  protect,
  asyncHandler(toggleWishlist)
);

router.route('/')
  .get(asyncHandler(getProducts))
  .post(
    protect,
    upload.array('images', 5),
    asyncHandler(createProduct)
  );

router.route('/:id')
  .get(asyncHandler(getProductById))
  .put(
    protect,
    upload.array('images', 5),
    asyncHandler(updateProduct)
  )
  .delete(
    protect,
    asyncHandler(deleteProduct)
  );

export default router;