import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { uploadExerciseVideo } from '../../domain/usecases/uploadExerciseVideo';
import { uploadProgressPhoto } from '../../domain/usecases/uploadProgressPhoto';

export const useUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      return { success: false, error: 'Permisos de galería denegados' };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      return { success: true, uri: result.assets[0].uri };
    }

    return { success: false, error: 'Selección cancelada' };
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      return { success: false, error: 'Permisos de cámara denegados' };
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      return { success: true, uri: result.assets[0].uri };
    }

    return { success: false, error: 'Captura cancelada' };
  };

  const pickVideo = async () => {
    const docResult: any = await DocumentPicker.getDocumentAsync({
      type: 'video/*',
      copyToCacheDirectory: true,
    });

    // DocumentPicker returns a result object; normalize shape
    if (docResult && (docResult.type === 'success' || !docResult.type) && (docResult.uri || docResult.assets?.[0]?.uri)) {
      return { success: true, uri: docResult.uri || docResult.assets?.[0]?.uri };
    }

    return { success: false, error: 'Selección cancelada' };
  };

  const uploadProgressImage = async (
    fileUri: string,
    usuarioId: string,
    rutinaId: number | null = null,
    pesoCorporal: number | null = null,
    notas: string | null = null
  ) => {
    setUploading(true);
    setProgress(0);

    try {
      const result = await uploadProgressPhoto(
        fileUri,
        usuarioId,
        rutinaId,
        pesoCorporal,
        notas
      );
      setProgress(100);
      return result;
    } catch (error: any) {
      return { success: false, error: error.message };
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const uploadVideo = async (fileUri: string) => {
    setUploading(true);
    setProgress(0);

    try {
      const result = await uploadExerciseVideo(fileUri);
      setProgress(100);
      return result;
    } catch (error: any) {
      return { success: false, error: error.message };
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return {
    uploading,
    progress,
    pickImage,
    takePhoto,
    pickVideo,
    uploadProgressImage,
    uploadVideo,
  };
};
