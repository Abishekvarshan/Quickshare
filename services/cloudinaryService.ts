
import { CloudinaryResponse } from '../types';

export const uploadToCloudinary = async (
  file: File, 
  cloudName: string, 
  uploadPreset: string
): Promise<CloudinaryResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error('Upload to Cloudinary failed');
  }

  return response.json();
};
