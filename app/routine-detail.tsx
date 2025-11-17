import { Camera, ChevronLeft, X } from '@/components/ui/icon';
import { rutinaService } from '@/src/data/services/rutinaService';
import { Rutina } from '@/src/domain/entities/Rutina';
import { useAuth } from '@/src/presentation/hooks/useAuth';
import { useUpload } from '@/src/presentation/hooks/useUpload';
import { ResizeMode, Video } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function RoutineDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { perfil } = useAuth();
  const { pickVideo, uploadVideo, uploading } = useUpload();
  const [rutina, setRutina] = useState<Rutina | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarRutina();
  }, [id]);

  const cargarRutina = async () => {
    try {
      const data = await rutinaService.getRutinaById(Number(id));
      setRutina(data);
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar la rutina');
    } finally {
      setLoading(false);
    }
  };

  const handleAddVideo = async () => {
    const result = await pickVideo();
    
    if (!result.success) {
      if (result.error !== 'Selección cancelada') {
        Alert.alert('Error', result.error || 'No se pudo seleccionar el video');
      }
      return;
    }

    const uploadResult = await uploadVideo(result.uri);
    
    if (uploadResult.success && uploadResult.url) {
      try {
        const updatedRutina = await rutinaService.addVideoToRutina(
          Number(id),
          uploadResult.url
        );
        setRutina(updatedRutina);
        Alert.alert('Éxito', 'Video subido correctamente');
      } catch (error) {
        Alert.alert('Error', 'No se pudo agregar el video a la rutina');
      }
    } else {
      Alert.alert('Error', uploadResult.error || 'No se pudo subir el video');
    }
  };

  const handleRemoveVideo = async (videoUrl: string) => {
    Alert.alert(
      'Eliminar Video',
      '¿Estás seguro de que quieres eliminar este video?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedRutina = await rutinaService.removeVideoFromRutina(
                Number(id),
                videoUrl
              );
              setRutina(updatedRutina);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el video');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (!rutina) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Rutina no encontrada</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{rutina.nombre}</Text>
          {rutina.descripcion && (
            <Text style={styles.headerSubtitle}>{rutina.descripcion}</Text>
          )}
        </View>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Videos Demostrativos</Text>
            {perfil?.rol === 'entrenador' && (
              <TouchableOpacity
                style={styles.addVideoButton}
                onPress={handleAddVideo}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator size="small" color="#6366f1" />
                ) : (
                  <>
                    <Camera size={18} color="#6366f1" />
                    <Text style={styles.addVideoText}>Agregar</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          {rutina.videos_urls && rutina.videos_urls.length > 0 ? (
            <View style={styles.videosList}>
              {rutina.videos_urls.map((videoUrl, index) => (
                <View key={index} style={styles.videoCard}>
                  <View style={styles.videoHeader}>
                    <Text style={styles.videoTitle}>Video {index + 1}</Text>
                    {perfil?.rol === 'entrenador' && (
                      <TouchableOpacity
                        onPress={() => handleRemoveVideo(videoUrl)}
                        style={styles.deleteButton}
                      >
                        <X size={20} color="#ef4444" />
                      </TouchableOpacity>
                    )}
                  </View>
                  <Video
                    source={{ uri: videoUrl }}
                    style={styles.video}
                    useNativeControls
                    resizeMode={ResizeMode.CONTAIN}
                    isLooping
                  />
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyVideos}>
              <Camera size={48} color="#9ca3af" />
              <Text style={styles.emptyVideosText}>
                {perfil?.rol === 'entrenador'
                  ? 'Agrega videos demostrativos para tus ejercicios'
                  : 'No hay videos disponibles'}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  addVideoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eef2ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  addVideoText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
  },
  videosList: {
    gap: 12,
  },
  videoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  videoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  deleteButton: {
    padding: 4,
  },
  video: {
    width: '100%',
    height: 200,
    backgroundColor: '#000',
    borderRadius: 8,
  },
  emptyVideos: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  emptyVideosText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 12,
  },
});
