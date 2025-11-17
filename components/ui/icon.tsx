import { Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import {
  IoniconProps,
  MaterialCommunityIconProps,
  MaterialIconProps,
} from './types';

export const User: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'person'} size={props.size || 24} color={props.color || '#111827'} />
);

export const UserPlus: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'person-add'} size={props.size || 24} color={props.color || '#111827'} />
);

export const Mail: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'mail'} size={props.size || 20} color={props.color || '#111827'} />
);

export const Lock: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'lock-closed'} size={props.size || 20} color={props.color || '#111827'} />
);

export const LogIn: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'log-in'} size={props.size || 20} color={props.color || '#111827'} />
);

export const LogOut: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'log-out'} size={props.size || 20} color={props.color || '#111827'} />
);

export const Dumbbell: React.FC<MaterialCommunityIconProps> = (props) => (
  <MaterialCommunityIcons name={(props.name as any) || 'dumbbell'} size={props.size || 24} color={props.color || '#111827'} />
);

export const Calendar: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'calendar'} size={props.size || 24} color={props.color || '#111827'} />
);

export const TrendingUp: React.FC<MaterialIconProps> = (props) => (
  <MaterialIcons name={(props.name as any) || 'trending-up'} size={props.size || 20} color={props.color || '#111827'} />
);

export const ChevronRight: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'chevron-forward'} size={props.size || 20} color={props.color || '#9ca3af'} />
);

export const Clock: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'time'} size={props.size || 14} color={props.color || '#6b7280'} />
);

export const ListChecks: React.FC<MaterialCommunityIconProps> = (props) => (
  <MaterialCommunityIcons name={(props.name as any) || 'playlist-check'} size={props.size || 14} color={props.color || '#10b981'} />
);

export const ChevronLeft: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'chevron-back'} size={props.size || 20} color={props.color || '#111827'} />
);

export const Plus: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'add'} size={props.size || 20} color={props.color || '#fff'} />
);

export const X: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'close'} size={props.size || 20} color={props.color || '#ef4444'} />
);

export const Camera: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'camera'} size={props.size || 20} color={props.color || '#111827'} />
);

export const ImageIcon: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'images'} size={props.size || 20} color={props.color || '#111827'} />
);

export const Weight: React.FC<MaterialCommunityIconProps> = (props) => (
  <MaterialCommunityIcons name={(props.name as any) || 'weight-kilogram'} size={props.size || 16} color={props.color || '#6366f1'} />
);

export const AlertCircle: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'alert-circle'} size={props.size || 20} color={props.color || '#f59e0b'} />
);

export const CheckCircle: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'checkmark-circle'} size={props.size || 20} color={props.color || '#10b981'} />
);

export const Info: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'information-circle'} size={props.size || 20} color={props.color || '#111827'} />
);

export const XCircle: React.FC<IoniconProps> = (props) => (
  <Ionicons name={(props.name as any) || 'close-circle'} size={props.size || 20} color={props.color || '#ef4444'} />
);

