import { AlertCircle, CheckCircle, Info, XCircle } from '@/components/ui/icon';
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

interface AlertProps {
  type?: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  style?: ViewStyle;
}

export const Alert: React.FC<AlertProps> = ({
  type = 'info',
  title,
  message,
  style,
}) => {
  const icons = {
    success: <CheckCircle size={20} color="#10b981" />,
    error: <XCircle size={20} color="#ef4444" />,
    warning: <AlertCircle size={20} color="#f59e0b" />,
    info: <Info size={20} color="#6366f1" />,
  };

  const colors = {
    success: { bg: '#d1fae5', border: '#10b981', text: '#065f46' },
    error: { bg: '#fee2e2', border: '#ef4444', text: '#991b1b' },
    warning: { bg: '#fef3c7', border: '#f59e0b', text: '#92400e' },
    info: { bg: '#e0e7ff', border: '#6366f1', text: '#3730a3' },
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors[type].bg, borderColor: colors[type].border },
        style,
      ]}
    >
      <View style={styles.iconContainer}>{icons[type]}</View>
      <View style={styles.content}>
        {title && (
          <Text style={[styles.title, { color: colors[type].text }]}>
            {title}
          </Text>
        )}
        <Text style={[styles.message, { color: colors[type].text }]}>
          {message}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  iconContainer: {
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
  },
});
