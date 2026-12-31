import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name:
    process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function uploadToAloneFascism(
  fileDataUrl: string,
  subFolder: 'posts' | 'avatars' = 'posts'
) {
  const result = await cloudinary.uploader.upload(fileDataUrl, {
    folder: `alone_fascism/${subFolder}`,
    resource_type: 'image',
    transformation: [{ fetch_format: 'auto', quality: 'auto' }],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

export { cloudinary };
