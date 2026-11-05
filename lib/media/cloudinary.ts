import { v2 as cloudinary } from 'cloudinary';
import { getEnv } from '@/lib/config/env';

export function getCloudinaryClient(): typeof cloudinary {
  const env = getEnv();
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export function generateCloudinarySignature(paramsToSign: Record<string, string | number>): {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
} {
  const env = getEnv();
  const client = getCloudinaryClient();
  const signature = client.utils.api_sign_request(paramsToSign, env.CLOUDINARY_API_SECRET);

  return {
    signature,
    timestamp: Number(paramsToSign.timestamp),
    apiKey: env.CLOUDINARY_API_KEY,
    cloudName: env.CLOUDINARY_CLOUD_NAME,
  };
}

