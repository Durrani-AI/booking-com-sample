import 'dotenv/config';
import { Router, Request, Response } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { authenticate } from '../middleware/auth';

const router = Router();
const isCloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Upload image (base64)
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    if (!isCloudinaryConfigured) {
      return res.status(503).json({ error: 'Cloudinary is not configured' });
    }

    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ error: 'Image data is required' });
    }

    const result = await cloudinary.uploader.upload(image, {
      folder: 'booking-platform',
      transformation: [
        { width: 1200, height: 800, crop: 'fill', quality: 'auto' },
      ],
    });

    res.json({
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// Delete image
router.delete('/:publicId', authenticate, async (req: Request<{ publicId: string }>, res: Response) => {
  try {
    if (!isCloudinaryConfigured) {
      return res.status(503).json({ error: 'Cloudinary is not configured' });
    }

    await cloudinary.uploader.destroy(req.params.publicId);
    res.json({ message: 'Image deleted' });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({ error: 'Failed to delete image' });
  }
});

export default router;
