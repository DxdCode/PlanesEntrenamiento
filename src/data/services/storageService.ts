import { supabase } from './supabaseClient';
import * as FileSystem from 'expo-file-system/legacy';

export const storageService = {
  // Convertir URI a ArrayBuffer (Supabase lo acepta directamente)
  async uriToArrayBuffer(uri: string): Promise<ArrayBuffer> {
    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer; // <-- ArrayBuffer
  },

  async uploadFile(bucket: string, path: string, fileUri: string, contentType: string) {
    const arrayBuffer = await this.uriToArrayBuffer(fileUri);

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, arrayBuffer, {
        contentType,
        upsert: false,
      });

    if (error) throw error;

    return this.getPublicUrl(bucket, data.path);
  },

  uploadImage(fileUri: string, bucket = 'progreso-fotos') {
    const fileName = `${Date.now()}.jpg`;
    return this.uploadFile(bucket, fileName, fileUri, 'image/jpeg');
  },

  uploadVideo(fileUri: string, bucket = 'videos-ejercicios') {
    const fileName = `${Date.now()}.mp4`;
    return this.uploadFile(bucket, fileName, fileUri, 'video/mp4');
  },

  getPublicUrl(bucket: string, path: string) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  },
};