import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadFile(buffer, originalName) {
  return new Promise((resolve, reject) => {
    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'auto', folder: 'marketing-portal', public_id: `${Date.now()}_${safeName}` },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });
}

export async function deleteCloudinaryFile(publicId) {
  if (!publicId) return;
  return cloudinary.uploader.destroy(publicId, { resource_type: 'auto' }).catch(console.error);
}
