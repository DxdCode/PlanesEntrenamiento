import {
  Plus,
  TrendingUp,
  Weight,
  X
} from '@/components/ui/icon';
import { useAuth } from '@/src/presentation/hooks/useAuth';
import { useProgress } from '@/src/presentation/hooks/useProgress';
import { useUpload } from '@/src/presentation/hooks/useUpload';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function ProgressScreen() {
  const { user, perfil } = useAuth();
  const { progresos, loading, refetch } = useProgress(user?.id);
  const { pickImage, takePhoto, uploadProgressImage, uploading } = useUpload();
  const [modalVisible, setModalVisible] = useState(false);
  const [peso, setPeso] = useState('');
  const [notas, setNotas] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handlePickImage = async () => {
    const result = await pickImage();
    if (result.success && result.uri) {
      setSelectedImage(result.uri);
      setModalVisible(true);
    }
  };

  const handleTakePhoto = async () => {
    const result = await takePhoto();
    if (result.success && result.uri) {
      setSelectedImage(result.uri);
      setModalVisible(true);
    }
  };

  const handleSaveProgress = async () => {
    if (!selectedImage || !user?.id) return;

    const pesoValue = peso ? parseFloat(peso) : null;
    
    const result = await uploadProgressImage(
      selectedImage,
      user.id,
      null,
      pesoValue,
      notas || null
    );

    if (result.success) {
      Alert.alert('Éxito', 'Progreso guardado correctamente');
      setModalVisible(false);
      setSelectedImage(null);
      setPeso('');
      setNotas('');
      refetch();
    } else {
      Alert.alert('Error', result.error || 'No se pudo guardar el progreso');
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Añadir Progreso',
      'Elige una opción',
      [
        { text: 'Tomar Foto', onPress: handleTakePhoto },
        { text: 'Seleccionar de Galería', onPress: handlePickImage },
        { text: 'Cancelar', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refetch} />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Mi Progreso</Text>
            <Text style={styles.headerSubtitle}>
              {progresos.length} {progresos.length === 1 ? 'registro' : 'registros'}
            </Text>
          </View>
          {perfil?.rol !== 'entrenador' && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={showImageOptions}
            >
              <Plus size={24} color="#fff" />
            </TouchableOpacity>
          )}
        </View>

        {progresos.length > 0 ? (
          <View style={styles.list}>
            {progresos.map((progreso) => (
              <View key={progreso.id} style={styles.card}>
                {progreso.foto_url && (
                  <Image
                    source={{ uri: progreso.foto_url }}
                    style={styles.cardImage}
                    resizeMode="cover"
                  />
                )}
                <View style={styles.cardContent}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardIcon}>
                      <TrendingUp size={20} color="#f59e0b" />
                    </View>
                    <Text style={styles.cardDate}>
                      {new Date(progreso.fecha).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                  
                  {progreso.peso_corporal && (
                    <View style={styles.cardWeight}>
                      <Weight size={16} color="#6366f1" />
                      <Text style={styles.cardWeightText}>
                        {progreso.peso_corporal} kg
                      </Text>
                    </View>
                  )}

                  {progreso.notas && (
                    <Text style={styles.cardNotes}>{progreso.notas}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <TrendingUp size={48} color="#9ca3af" />
            </View>
            <Text style={styles.emptyTitle}>No hay registros de progreso</Text>
            <Text style={styles.emptyText}>
              Comienza a registrar tu progreso con fotos y medidas
            </Text>
            {perfil?.rol !== 'entrenador' && (
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={showImageOptions}
              >
                <Text style={styles.emptyButtonText}>Añadir Progreso</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        presentationStyle="overFullScreen"
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlayAbsolute}>
          <View style={styles.modalContentAbsolute}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo Progreso</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {selectedImage && (
              <Image
                source={{ uri: selectedImage }}
                style={styles.modalImage}
                resizeMode="cover"
              />
            )}

            <View style={styles.modalForm}>
              <TextInput
                style={styles.modalInput}
                placeholder="Peso corporal (kg)"
                placeholderTextColor="#9ca3af"
                value={peso}
                onChangeText={setPeso}
                keyboardType="numeric"
              />

              <TextInput
                style={[styles.modalInput, styles.modalTextArea]}
                placeholder="Notas (opcional)"
                placeholderTextColor="#9ca3af"
                value={notas}
                onChangeText={setNotas}
                multiline
                numberOfLines={3}
              />

              <TouchableOpacity
                style={[styles.modalButton, uploading && styles.modalButtonDisabled]}
                onPress={handleSaveProgress}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.modalButtonText}>Guardar Progreso</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#f3f4f6',
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fef3c7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  cardWeight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cardWeightText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366f1',
  },
  cardNotes: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  modalImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#f3f4f6',
  },
  modalForm: {
    padding: 20,
  },
  modalInput: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#111827',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  modalTextArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  modalButtonDisabled: {
    opacity: 0.6,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlayAbsolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  modalContentAbsolute: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
  },
});
