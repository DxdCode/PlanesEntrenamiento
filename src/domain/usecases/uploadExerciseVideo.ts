import { storageService } from '../../data/services/storageService';

export const uploadExerciseVideo = async (fileUri: string) => {
  try {
    const videoUrl = await storageService.uploadVideo(fileUri, 'videos-ejercicios');
    return { success: true, url: videoUrl };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};
