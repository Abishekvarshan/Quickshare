
export type ItemType = 'link' | 'image' | 'document' | 'text';

export interface SharedItem {
  id: string;
  type: ItemType;
  content: string; // URL or text
  title?: string;
  fileName?: string;
  createdAt: number;
  expiresAt: number;
  metadata?: {
    summary?: string;
    mimeType?: string;
    size?: number;
  };
}

export interface AppConfig {
  firebaseConfig: {
    apiKey: string;
    authDomain: string;
    databaseURL: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
  };
  cloudinary: {
    cloudName: string;
    uploadPreset: string;
  };
}

export interface CloudinaryResponse {
  secure_url: string;
  public_id: string;
  format: string;
  resource_type: string;
  bytes: number;
  original_filename: string;
}
