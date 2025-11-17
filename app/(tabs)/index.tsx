import { Calendar, Dumbbell, LogOut, TrendingUp, User } from '@/components/ui/icon';
import { useAuth } from '@/src/presentation/hooks/useAuth';
import { usePlans } from '@/src/presentation/hooks/usePlans';
import { useProgress } from '@/src/presentation/hooks/useProgress';
import { useRoutines } from '@/src/presentation/hooks/useRoutines';
import React from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function HomeScreen() {
  const { perfil, user, logout, loading: authLoading } = useAuth();
  const { rutinas, loading: rutinasLoading } = useRoutines();
  const { planes, loading: planesLoading } = usePlans();
  const { progresos, loading: progresoLoading } = useProgress(user?.id);

  const handleLogout = async () => {
    await logout();
  };

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.profileCard}>
          <View style={styles.profileIcon}>
            <User size={32} color="#6366f1" />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{perfil?.nombre || 'Usuario'}</Text>
            <View style={styles.rolBadge}>
              <Text style={styles.rolText}>
                {perfil?.rol === 'entrenador' ? '🏋️ Entrenador' : '👤 Usuario'}
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <LogOut size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <Dumbbell size={24} color="#6366f1" />
          </View>
          <Text style={styles.statValue}>{rutinasLoading ? '-' : rutinas.length}</Text>
          <Text style={styles.statLabel}>Rutinas</Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <Calendar size={24} color="#10b981" />
          </View>
          <Text style={styles.statValue}>{planesLoading ? '-' : planes.length}</Text>
          <Text style={styles.statLabel}>Planes</Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <TrendingUp size={24} color="#f59e0b" />
          </View>
          <Text style={styles.statValue}>{progresoLoading ? '-' : progresos.length}</Text>
          <Text style={styles.statLabel}>Registros</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actividad Reciente</Text>
        {progresoLoading ? (
          <ActivityIndicator color="#6366f1" />
        ) : progresos.length > 0 ? (
          progresos.slice(0, 5).map((progreso) => (
            <View key={progreso.id} style={styles.activityCard}>
              <View style={styles.activityIcon}>
                <TrendingUp size={20} color="#6366f1" />
              </View>
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>
                  Progreso registrado
                </Text>
                <Text style={styles.activityDate}>
                  {new Date(progreso.fecha).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </Text>
                {progreso.peso_corporal && (
                  <Text style={styles.activityDetail}>
                    Peso: {progreso.peso_corporal} kg
                  </Text>
                )}
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No hay actividad reciente</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bienvenido</Text>
        <Text style={styles.welcomeText}>
          {perfil?.rol === 'entrenador'
            ? 'Gestiona las rutinas y planes de tus usuarios.'
            : 'Revisa tus rutinas asignadas y registra tu progreso.'}
        </Text>
      </View>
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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  rolBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#eef2ff',
    borderRadius: 12,
  },
  rolText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6366f1',
  },
  logoutButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f9fafb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  activityCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  activityDate: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 2,
  },
  activityDetail: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '500',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
  },
  welcomeText: {
    fontSize: 16,
    color: '#6b7280',
    lineHeight: 24,
  },
});
