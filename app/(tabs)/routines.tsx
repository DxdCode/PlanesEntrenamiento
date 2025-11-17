import { ChevronRight, Clock, Dumbbell, Plus, UserPlus } from '@/components/ui/icon';
import { useAuth } from '@/src/presentation/hooks/useAuth';
import { useRoutines } from '@/src/presentation/hooks/useRoutines';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function RoutinesScreen() {
  const router = useRouter();
  const { user, perfil } = useAuth();
  const { rutinas, loading, refetch, createRoutine } = useRoutines();
  const [modalVisible, setModalVisible] = useState(false);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [creating, setCreating] = useState(false);
  const [modalUsuariosVisible, setModalUsuariosVisible] = useState(false);
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [loadingUsuarios, setLoadingUsuarios] = useState(false);
  const [selectedRutinaToAssign, setSelectedRutinaToAssign] = useState<number | null>(null);

  const handleCreate = async () => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre de la rutina es obligatorio');
      return;
    }
    if (!user?.id) {
      Alert.alert('Error', 'Debes iniciar sesión para crear rutinas');
      return;
    }
    
    setCreating(true);
    const result = await createRoutine(user.id, nombre.trim(), descripcion.trim() || null);
    setCreating(false);
    
    if (result.success) {
      Alert.alert('Éxito', 'Rutina creada correctamente');
      setModalVisible(false);
      setNombre('');
      setDescripcion('');
    } else {
      Alert.alert('Error', result.error || 'No se pudo crear la rutina');
    }
  };

  const cargarUsuarios = async () => {
    setLoadingUsuarios(true);
    try {
      const data = await (await import('@/src/data/services/perfilService')).perfilService.getAllUsuarios();
      setUsuarios(data);
    } catch (error: any) {
      Alert.alert('Error', 'No se pudieron cargar los usuarios');
    } finally {
      setLoadingUsuarios(false);
    }
  };

  const handleOpenAssignModal = (rutinaId: number) => {
    setSelectedRutinaToAssign(rutinaId);
    setModalUsuariosVisible(true);
    cargarUsuarios();
  };

  const handleAsignarUsuario = async (usuarioId: string) => {
    if (!user?.id || !selectedRutinaToAssign) return;
    try {
      const { asignacionService } = await import('@/src/data/services/asignacionService');
      await asignacionService.createAsignacion(usuarioId, user.id, selectedRutinaToAssign, null);
      Alert.alert('Éxito', 'Rutina asignada al usuario');
      setModalUsuariosVisible(false);
      setSelectedRutinaToAssign(null);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo asignar la rutina');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={refetch} />
      }
    >
      <View style={[styles.header, styles.headerRow]}>
        <View>
          <Text style={styles.headerTitle}>
            {perfil?.rol === 'entrenador' ? 'Mis Rutinas' : 'Rutinas Disponibles'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {rutinas.length} {rutinas.length === 1 ? 'rutina' : 'rutinas'} en total
          </Text>
        </View>
        {perfil?.rol === 'entrenador' && (
          <TouchableOpacity style={styles.headerAddButton} onPress={() => setModalVisible(true)}>
            <Plus size={18} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {rutinas.length > 0 ? (
        <View style={styles.list}>
          {rutinas.map((rutina) => (
            <TouchableOpacity 
              key={rutina.id} 
              style={styles.card}
              onPress={() => router.push({
                pathname: '/routine-detail',
                params: {
                  id: rutina.id,
                  nombre: rutina.nombre,
                  descripcion: rutina.descripcion || '',
                },
              })}
            >
              <View style={styles.cardIcon}>
                <Dumbbell size={24} color="#6366f1" />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{rutina.nombre}</Text>
                {rutina.descripcion && (
                  <Text style={styles.cardDescription} numberOfLines={2}>
                    {rutina.descripcion}
                  </Text>
                )}
                <View style={styles.cardFooter}>
                  <Clock size={14} color="#6b7280" />
                  <Text style={styles.cardDate}>
                    {new Date(rutina.created_at).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {perfil?.rol === 'entrenador' && (
                  <TouchableOpacity
                    style={{ marginRight: 12 }}
                    onPress={() => handleOpenAssignModal(rutina.id)}
                  >
                    <UserPlus size={20} color="#10b981" />
                  </TouchableOpacity>
                )}
                <ChevronRight size={20} color="#9ca3af" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Dumbbell size={48} color="#9ca3af" />
          </View>
          <Text style={styles.emptyTitle}>No hay rutinas disponibles</Text>
          <Text style={styles.emptyText}>
            {perfil?.rol === 'entrenador'
              ? 'Crea tu primera rutina para empezar'
              : 'Tu entrenador aún no ha creado rutinas'}
          </Text>
        </View>
      )}

      {/* create button moved to header */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="overFullScreen"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlayAbsolute}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nueva Rutina</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Nombre de la rutina"
              value={nombre}
              onChangeText={setNombre}
              placeholderTextColor="#9ca3af"
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descripción (opcional)"
              value={descripcion}
              onChangeText={setDescripcion}
              multiline
              numberOfLines={4}
              placeholderTextColor="#9ca3af"
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.buttonSecondary]}
                onPress={() => {
                  setModalVisible(false);
                  setNombre('');
                  setDescripcion('');
                }}
                disabled={creating}
              >
                <Text style={styles.buttonSecondaryText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.button, styles.buttonPrimary]}
                onPress={handleCreate}
                disabled={creating}
              >
                {creating ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.buttonPrimaryText}>Crear</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal para asignar rutina a usuario (entrenadores) */}
      <Modal
        visible={modalUsuariosVisible}
        animationType="slide"
        presentationStyle="overFullScreen"
        transparent
        onRequestClose={() => setModalUsuariosVisible(false)}
      >
        <View style={styles.modalOverlayAbsolute}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Seleccionar Usuario</Text>
            {loadingUsuarios ? (
              <ActivityIndicator size="large" color="#6366f1" />
            ) : usuarios.length > 0 ? (
              usuarios.map((u) => (
                <TouchableOpacity
                  key={u.id}
                  style={styles.usuarioItem}
                  onPress={() => handleAsignarUsuario(u.id)}
                >
                  <View style={styles.avatarContainer}>
                    <Dumbbell size={20} color="#6366f1" />
                  </View>
                  <Text style={styles.usuarioNombre}>{u.nombre || 'Usuario sin nombre'}</Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.emptyText}>No hay usuarios disponibles</Text>
            )}
            <TouchableOpacity
              style={[styles.button, styles.buttonSecondary]}
              onPress={() => setModalUsuariosVisible(false)}
            >
              <Text style={styles.buttonSecondaryText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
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
  list: {
    padding: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardDate: {
    fontSize: 12,
    color: '#6b7280',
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
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalOverlayAbsolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerAddButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    marginBottom: 16,
    backgroundColor: '#f9fafb',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#6366f1',
  },
  buttonPrimaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonSecondary: {
    backgroundColor: '#f3f4f6',
  },
  buttonSecondaryText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  usuarioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    marginBottom: 8,
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  usuarioNombre: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
});
