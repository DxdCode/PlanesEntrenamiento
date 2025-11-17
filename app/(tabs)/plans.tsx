import { Calendar, ChevronRight, Clock, ListChecks, Plus, UserPlus } from '@/components/ui/icon';
import { useAuth } from '@/src/presentation/hooks/useAuth';
import { usePlans } from '@/src/presentation/hooks/usePlans';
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

export default function PlansScreen() {
  const { user, perfil } = useAuth();
  const { planes, loading, refetch, createPlan } = usePlans();

  const [modalVisible, setModalVisible] = useState(false);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [creating, setCreating] = useState(false);
  const [availableRutinas, setAvailableRutinas] = useState<any[]>([]);
  const [loadingRutinas, setLoadingRutinas] = useState(false);
  const [selectedRutinasIds, setSelectedRutinasIds] = useState<number[]>([]);

  const [modalUsuariosVisible, setModalUsuariosVisible] = useState(false);
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [loadingUsuarios, setLoadingUsuarios] = useState(false);

  const [modalAsignacionesVisible, setModalAsignacionesVisible] = useState(false);
  const [asignaciones, setAsignaciones] = useState<any[]>([]);
  const [loadingAsignaciones, setLoadingAsignaciones] = useState(false);
  const [modalRutinasVisible, setModalRutinasVisible] = useState(false);
  const [rutinasForModal, setRutinasForModal] = useState<any[]>([]);
  const [loadingRutinasModal, setLoadingRutinasModal] = useState(false);

  const [selectedPlanToAssign, setSelectedPlanToAssign] = useState<number | null>(null);
  const [expandedPlanId, setExpandedPlanId] = useState<number | null>(null);

  const cargarUsuarios = async () => {
    setLoadingUsuarios(true);
    try {
      const data = await (await import('@/src/data/services/perfilService')).perfilService.getAllUsuarios();
      setUsuarios(data);
    } catch {
      Alert.alert('Error', 'No se pudieron cargar los usuarios');
    } finally {
      setLoadingUsuarios(false);
    }
  };

  const cargarRutinasForCreate = async () => {
    if (!user?.id) return;
    setLoadingRutinas(true);
    try {
      const { rutinaService } = await import('@/src/data/services/rutinaService');
      const data = await rutinaService.getRutinasByEntrenador(user.id);
      setAvailableRutinas(data || []);
    } catch (err) {
      Alert.alert('Error', 'No se pudieron cargar las rutinas');
    } finally {
      setLoadingRutinas(false);
    }
  };

  const handleOpenAssignModalPlan = (planId: number) => {
    setSelectedPlanToAssign(planId);
    setModalUsuariosVisible(true);
    cargarUsuarios();
  };

  const handleAsignarUsuarioPlan = async (usuarioId: string) => {
    if (!user?.id || !selectedPlanToAssign) return;
    try {
      const { asignacionService } = await import('@/src/data/services/asignacionService');
      await asignacionService.createAsignacion(usuarioId, user.id, null, selectedPlanToAssign);

      Alert.alert('Éxito', 'Plan asignado al usuario');

      if (modalAsignacionesVisible && selectedPlanToAssign) {
        await cargarAsignacionesPlan(selectedPlanToAssign);
      }

      setModalUsuariosVisible(false);
      setSelectedPlanToAssign(null);
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'No se pudo asignar el plan');
    }
  };

  const cargarAsignacionesPlan = async (planId: number) => {
    setLoadingAsignaciones(true);
    try {
      const { asignacionService } = await import('@/src/data/services/asignacionService');
      const data = await asignacionService.getAsignacionesByPlan(planId);
      setAsignaciones(data);
    } catch {
      Alert.alert('Error', 'No se pudieron cargar las asignaciones');
    } finally {
      setLoadingAsignaciones(false);
    }
  };

  const handleOpenVerAsignaciones = (planId: number) => {
    setSelectedPlanToAssign(planId);
    setModalAsignacionesVisible(true);
    cargarAsignacionesPlan(planId);
  };

  const cargarRutinasDePlan = async (planId: number, ids: number[] = []) => {
    setLoadingRutinasModal(true);
    try {
      // If there are no IDs, clear and return
      if (!ids || ids.length === 0) {
        setRutinasForModal([]);
        return;
      }

      // Use a SECURITY DEFINER RPC to fetch rutinas that belong to the plan.
      // This avoids RLS on `rutinas` blocking the query for regular usuarios.
      const { supabase } = await import('@/src/data/services/supabaseClient');
      const { data, error } = await supabase.rpc('get_rutinas_for_plan', { p_plan_id: planId });

      if (error) throw error;
      setRutinasForModal(data || []);
    } catch (err) {
      console.error('cargarRutinasDePlan error', err);
      Alert.alert('Error', 'No se pudieron cargar las rutinas del plan');
      setRutinasForModal([]);
    } finally {
      setLoadingRutinasModal(false);
    }
  };

  const handleEliminarAsignacion = async (asignacionId: number) => {
    try {
      const { asignacionService } = await import('@/src/data/services/asignacionService');
      await asignacionService.deleteAsignacion(asignacionId);

      Alert.alert('Éxito', 'Asignación eliminada');

      if (selectedPlanToAssign) await cargarAsignacionesPlan(selectedPlanToAssign);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo eliminar la asignación');
    }
  };

  const handleCreate = async () => {
    if (!nombre.trim()) return Alert.alert('Error', 'El nombre del plan es obligatorio');

    if (!user?.id) {
      Alert.alert('Error', 'Debes iniciar sesión para crear planes');
      return;
    }

    setCreating(true);
    const result = await createPlan(user.id, nombre.trim(), descripcion.trim() || null, selectedRutinasIds);
    setCreating(false);

    if (result.success) {
      Alert.alert('Éxito', 'Plan creado correctamente');
      setModalVisible(false);
      setNombre('');
      setDescripcion('');
      setSelectedRutinasIds([]);
    } else {
      Alert.alert('Error', result.error || 'No se pudo crear el plan');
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
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
    >
      {/* HEADER */}
      <View style={[styles.header, styles.headerRow]}>
        <View>
          <Text style={styles.headerTitle}>
            {perfil?.rol === 'entrenador' ? 'Mis Planes' : 'Planes Disponibles'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {planes.length} {planes.length === 1 ? 'plan' : 'planes'} en total
          </Text>
        </View>

        {perfil?.rol === 'entrenador' && (
          <TouchableOpacity
            style={styles.headerAddButton}
            onPress={() => {
              setModalVisible(true);
              cargarRutinasForCreate();
              setSelectedRutinasIds([]);
            }}
          >
            <Plus size={18} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* LISTA DE PLANES */}
      {planes.length > 0 ? (
        <View style={styles.list}>
          {planes.map((plan) => (
            <React.Fragment key={plan.id}>
              <TouchableOpacity
                style={styles.card}
                activeOpacity={0.8}
                onPress={() => setExpandedPlanId(expandedPlanId === plan.id ? null : plan.id)}
              >
                <View style={styles.cardIcon}>
                  <Calendar size={24} color="#10b981" />
                </View>

                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{plan.nombre}</Text>

                  {expandedPlanId === plan.id ? (
                    plan.descripcion ? (
                      <Text style={styles.cardDescription}>
                        {plan.descripcion}
                      </Text>
                    ) : (
                      <Text style={styles.cardDescription}>Sin descripción</Text>
                    )
                  ) : (
                    plan.descripcion ? (
                      <Text style={styles.cardDescription} numberOfLines={2}>
                        {plan.descripcion}
                      </Text>
                    ) : null
                  )}

                  <View style={styles.cardFooter}>
                    <View style={styles.cardTag}>
                      <ListChecks size={14} color="#10b981" />
                      <Text style={styles.cardTagText}>
                        {plan.rutinas_ids?.length || 0} rutinas
                      </Text>
                    </View>

                    <View style={styles.cardDivider} />

                    <Clock size={14} color="#6b7280" />
                    <Text style={styles.cardDate}>
                      {new Date(plan.created_at).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </Text>
                  </View>
                </View>

                {/* ACCIONES */}
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {perfil?.rol === 'entrenador' && (
                    <>
                      <TouchableOpacity
                        style={{ marginRight: 12 }}
                        onPress={() => handleOpenAssignModalPlan(plan.id)}
                      >
                        <UserPlus size={20} color="#10b981" />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={{ marginRight: 12 }}
                        onPress={() => handleOpenVerAsignaciones(plan.id)}
                      >
                        <Text style={{ color: '#6b7280', fontWeight: '600' }}>Ver</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  <ChevronRight size={20} color="#9ca3af" />
                </View>
              </TouchableOpacity>

              {expandedPlanId === plan.id && (
                <View style={{ marginTop: 8, paddingHorizontal: 20, paddingBottom: 12 }}>
                  <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' }}>
                    <Text style={{ color: '#6b7280', marginBottom: 8 }}>Detalles del plan</Text>
                    <View style={{ flexDirection: 'row' }}>
                      <TouchableOpacity
                        style={[styles.button, styles.buttonSecondary, { paddingVertical: 8, paddingHorizontal: 12 }]}
                        onPress={() => {
                          // Open modal showing rutinas included in this plan
                          cargarRutinasDePlan(plan.id, plan.rutinas_ids || []);
                          setModalRutinasVisible(true);
                        }}
                      >
                        <Text style={styles.buttonSecondaryText}>Ver rutinas</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}
            </React.Fragment>
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Calendar size={48} color="#9ca3af" />
          </View>
          <Text style={styles.emptyTitle}>No hay planes disponibles</Text>
          <Text style={styles.emptyText}>
            {perfil?.rol === 'entrenador'
              ? 'Crea tu primer plan de entrenamiento'
              : 'Tu entrenador aún no ha creado planes'}
          </Text>
        </View>
      )}

      {/* ---------------------- MODAL CREAR PLAN ---------------------- */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="overFullScreen"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlayAbsolute}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nuevo Plan</Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre del plan"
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
              placeholderTextColor="#9ca3af"
            />

            <Text style={{ fontSize: 14, color: '#374151', marginBottom: 8 }}>Seleccionar rutinas</Text>
            {loadingRutinas ? (
              <ActivityIndicator size="small" color="#6366f1" />
            ) : availableRutinas.length > 0 ? (
              availableRutinas.map((r) => (
                <TouchableOpacity
                  key={r.id}
                  style={[styles.usuarioItem, { flexDirection: 'row', justifyContent: 'space-between' }]}
                  onPress={() => {
                    setSelectedRutinasIds((prev) =>
                      prev.includes(r.id) ? prev.filter((id) => id !== r.id) : [...prev, r.id]
                    );
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Calendar size={18} color="#10b981" />
                    <Text style={{ marginLeft: 12 }}>{r.nombre}</Text>
                  </View>
                  <Text style={{ color: selectedRutinasIds.includes(r.id) ? '#10b981' : '#9ca3af', fontWeight: '600' }}>
                    {selectedRutinasIds.includes(r.id) ? '✓' : ''}
                  </Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.emptyText}>No hay rutinas disponibles</Text>
            )}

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

      {/* ---------------------- MODAL VER ASIGNACIONES ---------------------- */}
      <Modal
        visible={modalAsignacionesVisible}
        animationType="slide"
        presentationStyle="overFullScreen"
        transparent
        onRequestClose={() => setModalAsignacionesVisible(false)}
      >
        <View style={styles.modalOverlayAbsolute}>
          <View style={[styles.modalContent, { maxHeight: '80%' }]}>
            <Text style={styles.modalTitle}>Asignaciones ({asignaciones.length})</Text>

            {loadingAsignaciones ? (
              <ActivityIndicator size="large" color="#6366f1" />
            ) : asignaciones.length > 0 ? (
              <ScrollView style={{ maxHeight: 360 }}>
                {asignaciones.map((a) => (
                  <View key={a.id} style={styles.usuarioItem}>
                    <View style={styles.avatarContainer}>
                      <Calendar size={20} color="#10b981" />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.usuarioNombre}>{a.usuario?.nombre || a.usuario_id}</Text>
                      <Text style={{ color: '#6b7280', fontSize: 12 }}>
                        {new Date(a.fecha_asignacion).toLocaleString()}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.button, { backgroundColor: '#fee2e2', paddingHorizontal: 12 }]}
                      onPress={() => handleEliminarAsignacion(a.id)}
                    >
                      <Text style={{ color: '#b91c1c', fontWeight: '600' }}>Eliminar</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.emptyText}>No hay asignaciones para este plan</Text>
            )}

            <TouchableOpacity
              style={[styles.button, styles.buttonSecondary, { marginTop: 12 }]}
              onPress={() => setModalAsignacionesVisible(false)}
            >
              <Text style={styles.buttonSecondaryText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ---------------------- MODAL RUTINAS DEL PLAN ---------------------- */}
      <Modal
        visible={modalRutinasVisible}
        animationType="slide"
        presentationStyle="overFullScreen"
        transparent
        onRequestClose={() => setModalRutinasVisible(false)}
      >
        <View style={styles.modalOverlayAbsolute}>
          <View style={[styles.modalContent, { maxHeight: '80%' }]}>
            <Text style={styles.modalTitle}>Rutinas del plan ({rutinasForModal.length})</Text>

            {loadingRutinasModal ? (
              <ActivityIndicator size="large" color="#6366f1" />
            ) : rutinasForModal.length > 0 ? (
              <ScrollView style={{ maxHeight: 360 }}>
                {rutinasForModal.map((r) => (
                  <View key={r.id} style={styles.usuarioItem}>
                    <View style={styles.avatarContainer}>
                      <Calendar size={20} color="#10b981" />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.usuarioNombre}>{r.nombre}</Text>
                      {r.descripcion ? (
                        <Text style={{ color: '#6b7280', fontSize: 12 }}>{r.descripcion}</Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.emptyText}>No hay rutinas en este plan</Text>
            )}

            <TouchableOpacity
              style={[styles.button, styles.buttonSecondary, { marginTop: 12 }]}
              onPress={() => setModalRutinasVisible(false)}
            >
              <Text style={styles.buttonSecondaryText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ---------------------- MODAL ASIGNAR USUARIO ---------------------- */}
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
                  onPress={() => handleAsignarUsuarioPlan(u.id)}
                >
                  <View style={styles.avatarContainer}>
                    <Calendar size={20} color="#10b981" />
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

/* --------------------------- ESTILOS LIMPIOS --------------------------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  headerSubtitle: { fontSize: 14, color: '#6b7280' },
  headerAddButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
  },

  list: { padding: 20 },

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
    backgroundColor: '#d1fae5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },

  cardContent: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#111827' },
  cardDescription: { fontSize: 14, color: '#6b7280', marginBottom: 8 },
  cardFooter: { flexDirection: 'row', alignItems: 'center' },

  cardTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
  },

  cardTagText: { fontSize: 12, color: '#10b981', fontWeight: '600' },
  cardDivider: { width: 1, height: 14, backgroundColor: '#e5e7eb', marginHorizontal: 8 },
  cardDate: { fontSize: 12, color: '#6b7280' },

  emptyState: { padding: 40, alignItems: 'center' },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  emptyText: { fontSize: 14, color: '#6b7280', textAlign: 'center' },

  modalOverlayAbsolute: {
    flex: 1,
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },

  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },

  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 20 },

  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    marginBottom: 16,
  },

  textArea: { height: 100, textAlignVertical: 'top' },

  modalButtons: { flexDirection: 'row' },

  button: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  buttonPrimary: { backgroundColor: '#10b981' },
  buttonPrimaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  buttonSecondary: { backgroundColor: '#f3f4f6' },
  buttonSecondaryText: { fontSize: 16, fontWeight: '600', color: '#374151' },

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

  usuarioNombre: { fontSize: 16, fontWeight: '500', color: '#111827' },
});
