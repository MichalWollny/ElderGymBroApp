import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import ErrorResponse from '../utils/ErrorResponse.js';

// Memory storage; only accept image MIME types before buffering up to 10 MB.
const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype?.startsWith('image/')) cb(null, true);
    else cb(new ErrorResponse('Only image files are allowed', 400));
  },
});

// Lazy factory so importing this module has no side effects and tests can inject a mock adapter.
export const createCloudinaryUploader = (env = process.env) => {
  let configured = false;
  return async (file) => {
    if (!configured) {
      cloudinary.config({
        cloud_name: env.CLOUD_NAME,
        api_key: env.API_KEY,
        api_secret: env.API_SECRET,
      });
      configured = true;
    }
    const { secure_url } = await cloudinary.uploader.upload(
      `data:${file.mimetype};base64,${file.buffer.toString('base64')}`,
      {
        folder: 'profileAvatar',
        allowed_formats: ['jpeg', 'jpg', 'png', 'heic', 'heif', 'webp', 'avif'],
        transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
      },
    );
    return secure_url;
  };
};

export default upload;
