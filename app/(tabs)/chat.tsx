import { Plus, User } from '@/components/ui/icon';
import { perfilService } from '@/src/data/services/perfilService';
import { Perfil } from '@/src/domain/entities/Perfil';
import { useAuth } from '@/src/presentation/hooks/useAuth';
import { useChat } from '@/src/presentation/hooks/useChat';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function ChatScreen() {
  const { user, perfil } = useAuth();
  const [conversacionActual, setConversacionActual] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [modalUsuariosVisible, setModalUsuariosVisible] = useState(false);
  const [usuarios, setUsuarios] = useState<Perfil[]>([]);
  const [loadingUsuarios, setLoadingUsuarios] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const {
    conversaciones,
    mensajes,
    loading,
    sending,
    enviarMensaje,
    getOrCreateConversacion,
  } = useChat(conversacionActual || undefined, user?.id);

  // Para usuarios: obtener o crear conversación con su entrenador
  useEffect(() => {
    const initChat = async () => {
      if (perfil?.rol === 'usuario' && user?.id) {
        // Aquí necesitarías obtener el ID del entrenador asignado
        // Por ahora, si existe una conversación, la usamos
        if (conversaciones.length > 0) {
          setConversacionActual(conversaciones[0].id);
        }
      }
    };

    if (!loading && conversaciones.length > 0 && !conversacionActual) {
      initChat();
    }
  }, [conversaciones, loading, perfil, user]);

  const cargarUsuarios = async () => {
    setLoadingUsuarios(true);
    try {
      const data = await perfilService.getAllUsuarios();
      setUsuarios(data);
    } catch (error: any) {
      Alert.alert('Error', 'No se pudieron cargar los usuarios');
    } finally {
      setLoadingUsuarios(false);
    }
  };

  const handleIniciarConversacion = async (usuarioId: string) => {
    if (!user?.id) return;

    setModalUsuariosVisible(false);
    
    const result = await getOrCreateConversacion(user.id, usuarioId);
    
    if (result.success && result.conversacionId) {
      setConversacionActual(result.conversacionId);
    } else {
      Alert.alert('Error', result.error || 'No se pudo crear la conversación');
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || sending || !conversacionActual) return;

    const result = await enviarMensaje(inputText);
    if (result.success) {
      setInputText('');
      // Scroll al final
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const renderMensaje = ({ item }: { item: any }) => {
    const isMine = item.remitente_id === user?.id;
    
    return (
      <View
        style={[
          styles.mensajeContainer,
          isMine ? styles.mensajeMio : styles.mensajeOtro,
        ]}
      >
        <View
          style={[
            styles.mensajeBubble,
            isMine ? styles.bubbleMio : styles.bubbleOtro,
          ]}
        >
          <Text
            style={[
              styles.mensajeText,
              isMine ? styles.textMio : styles.textOtro,
            ]}
          >
            {item.contenido}
          </Text>
          <Text
            style={[
              styles.mensajeTime,
              isMine ? styles.timeMio : styles.timeOtro,
            ]}
          >
            {new Date(item.created_at).toLocaleTimeString('es-ES', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  };

  const renderConversacionItem = ({ item }: { item: any }) => {
    const otroUsuarioId =
      item.entrenador_id === user?.id ? item.usuario_id : item.entrenador_id;
    
    return (
      <TouchableOpacity
        style={styles.conversacionCard}
        onPress={() => setConversacionActual(item.id)}
      >
        <View style={styles.avatarContainer}>
          <User size={32} color="#6366f1" />
        </View>
        <View style={styles.conversacionInfo}>
          <View style={styles.conversacionHeader}>
            <Text style={styles.conversacionNombre}>
              {perfil?.rol === 'entrenador' ? 'Usuario' : 'Entrenador'}
            </Text>
            {item.ultimo_mensaje_fecha && (
              <Text style={styles.conversacionFecha}>
                {new Date(item.ultimo_mensaje_fecha).toLocaleDateString('es-ES', {
                  day: 'numeric',
                  month: 'short',
                })}
              </Text>
            )}
          </View>
          <View style={styles.conversacionFooter}>
            <Text style={styles.ultimoMensaje} numberOfLines={1}>
              {item.ultimo_mensaje || 'Sin mensajes'}
            </Text>
            {item.mensajes_no_leidos > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.mensajes_no_leidos}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && conversaciones.length === 0 && mensajes.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  // Vista de lista de conversaciones (solo para entrenadores con múltiples usuarios)
  if (!conversacionActual && perfil?.rol === 'entrenador') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Conversaciones</Text>
          <Text style={styles.headerSubtitle}>
            {conversaciones.length} {conversaciones.length === 1 ? 'conversación' : 'conversaciones'}
          </Text>
        </View>

        {conversaciones.length > 0 ? (
          <FlatList
            data={conversaciones}
            keyExtractor={(item) => item.id}
            renderItem={renderConversacionItem}
            contentContainerStyle={styles.conversacionesList}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No hay conversaciones</Text>
            <Text style={styles.emptyText}>
              Toca el botón + para iniciar un chat con un usuario
            </Text>
          </View>
        )}

        {/* FAB para iniciar conversación */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            setModalUsuariosVisible(true);
            cargarUsuarios();
          }}
          activeOpacity={0.8}
        >
          <Plus size={24} color="#fff" />
        </TouchableOpacity>

        {/* Modal para seleccionar usuario */}
        <Modal
          visible={modalUsuariosVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setModalUsuariosVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Seleccionar Usuario</Text>
              
              {loadingUsuarios ? (
                <ActivityIndicator size="large" color="#6366f1" />
              ) : usuarios.length > 0 ? (
                <FlatList
                  data={usuarios}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.usuarioItem}
                      onPress={() => handleIniciarConversacion(item.id)}
                    >
                      <View style={styles.avatarContainer}>
                        <User size={24} color="#6366f1" />
                      </View>
                      <Text style={styles.usuarioNombre}>
                        {item.nombre || 'Usuario sin nombre'}
                      </Text>
                    </TouchableOpacity>
                  )}
                  style={styles.usuariosList}
                />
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
      </View>
    );
  }

  // Vista de chat individual
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => perfil?.rol === 'entrenador' && setConversacionActual(null)}
          style={styles.headerBack}
        >
          {perfil?.rol === 'entrenador' && (
            <Text style={styles.headerBackText}>← Volver</Text>
          )}
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {perfil?.rol === 'entrenador' ? 'Chat con Usuario' : 'Chat con Entrenador'}
        </Text>
      </View>

      {conversacionActual ? (
        <>
          <FlatList
            ref={flatListRef}
            data={mensajes}
            keyExtractor={(item) => item.id}
            renderItem={renderMensaje}
            contentContainerStyle={styles.mensajesList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
          />

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Escribe un mensaje..."
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              placeholderTextColor="#9ca3af"
            />
            <TouchableOpacity
              style={[styles.sendButton, sending && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={sending || !inputText.trim()}
            >
              {sending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.sendButtonText}>→</Text>
              )}
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No hay conversación activa</Text>
          <Text style={styles.emptyText}>
            Espera a que tu entrenador inicie el chat
          </Text>
        </View>
      )}
    </KeyboardAvoidingView>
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
  headerBack: {
    marginBottom: 8,
  },
  headerBackText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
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
  conversacionesList: {
    padding: 16,
  },
  conversacionCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  conversacionInfo: {
    flex: 1,
  },
  conversacionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  conversacionNombre: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  conversacionFecha: {
    fontSize: 12,
    color: '#6b7280',
  },
  conversacionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ultimoMensaje: {
    flex: 1,
    fontSize: 14,
    color: '#6b7280',
  },
  badge: {
    backgroundColor: '#6366f1',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  mensajesList: {
    padding: 16,
  },
  mensajeContainer: {
    marginBottom: 12,
  },
  mensajeMio: {
    alignItems: 'flex-end',
  },
  mensajeOtro: {
    alignItems: 'flex-start',
  },
  mensajeBubble: {
    maxWidth: '75%',
    borderRadius: 16,
    padding: 12,
  },
  bubbleMio: {
    backgroundColor: '#6366f1',
    borderBottomRightRadius: 4,
  },
  bubbleOtro: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderBottomLeftRadius: 4,
  },
  mensajeText: {
    fontSize: 15,
    marginBottom: 4,
  },
  textMio: {
    color: '#fff',
  },
  textOtro: {
    color: '#111827',
  },
  mensajeTime: {
    fontSize: 11,
  },
  timeMio: {
    color: '#e0e7ff',
  },
  timeOtro: {
    color: '#9ca3af',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
    fontSize: 15,
    color: '#111827',
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
  },
  usuariosList: {
    maxHeight: 300,
    marginBottom: 16,
  },
  usuarioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    marginBottom: 8,
  },
  usuarioNombre: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  button: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondary: {
    backgroundColor: '#f3f4f6',
  },
  buttonSecondaryText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
});
