import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import type { Env } from '../env.js';
import { AppError } from '../errors.js';

const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB strict limit

export const uploadSignRequestSchema = z.strictObject({
  contentType: z.enum(ALLOWED_IMAGE_MIME_TYPES, {
    error: 'Only JPEG, PNG, WebP, or AVIF images are allowed.',
  }),
  fileSizeBytes: z
    .number()
    .int()
    .positive('File size must be greater than zero.')
    .max(MAX_UPLOAD_BYTES, 'Images must be 5 MB or smaller.'),
});

export interface SignedUploadPayload {
  cloudName: string;
  apiKey: string;
  folder: string;
  timestamp: number;
  signature: string;
  allowedFormats: string[];
  maxFileSizeBytes: number;
  resourceType: 'image';
}

export function createSignedImageUpload(env: Env): SignedUploadPayload {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_UPLOAD_FOLDER } = env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new AppError(
      503,
      'UPLOADS_UNAVAILABLE',
      'Image uploads are not configured yet on this environment.',
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const allowedFormats = ['jpg', 'jpeg', 'png', 'webp', 'avif'];
  const paramsToSign = {
    timestamp,
    folder: CLOUDINARY_UPLOAD_FOLDER,
    allowed_formats: allowedFormats.join(','),
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, CLOUDINARY_API_SECRET);

  return {
    cloudName: CLOUDINARY_CLOUD_NAME,
    apiKey: CLOUDINARY_API_KEY,
    folder: CLOUDINARY_UPLOAD_FOLDER,
    timestamp,
    signature,
    allowedFormats,
    maxFileSizeBytes: MAX_UPLOAD_BYTES,
    resourceType: 'image',
  };
}

export async function destroyCloudinaryAsset(env: Env, publicId: string): Promise<void> {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) return;
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}
