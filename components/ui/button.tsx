import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
    TextStyle,
} from 'react-native';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'danger';
    loading?: boolean;
    disabled?: boolean;
    icon?: React.ReactNode;
    style?: ViewStyle;
    textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
    title,
    onPress,
    variant = 'primary',
    loading = false,
    disabled = false,
    icon,
    style,
    textStyle,
}) => {
    const isDisabled = disabled || loading;

    const backgroundStyles = {
        primary: styles.buttonPrimary,
        secondary: styles.buttonSecondary,
        outline: styles.buttonOutline,
        danger: styles.buttonDanger,
    };

    const textStyles = {
        primary: styles.buttonTextPrimary,
        secondary: styles.buttonTextSecondary,
        outline: styles.buttonTextOutline,
        danger: styles.buttonTextDanger,
    };

    return (
        <TouchableOpacity
            style={[styles.button, backgroundStyles[variant], isDisabled && styles.buttonDisabled, style]}
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.7}
        >
            {loading ? (
                <ActivityIndicator color={variant === 'outline' ? '#6366f1' : '#fff'} size="small" />
            ) : (
                <>
                    {icon && <View style={styles.icon}>{icon}</View>}
                    <Text style={[styles.buttonText, textStyles[variant], textStyle]}>{title}</Text>
                </>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 56,
        borderRadius: 12,
        paddingHorizontal: 24,
    },
    buttonPrimary: { backgroundColor: '#6366f1' },
    buttonSecondary: { backgroundColor: '#10b981' },
    buttonOutline: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#6366f1' },
    buttonDanger: { backgroundColor: '#ef4444' },
    buttonDisabled: { opacity: 0.5 },

    buttonText: { fontSize: 16, fontWeight: '600' },
    buttonTextPrimary: { color: '#fff' },
    buttonTextSecondary: { color: '#fff' },
    buttonTextOutline: { color: '#6366f1' },
    buttonTextDanger: { color: '#fff' },

    icon: { marginRight: 8 },
});
