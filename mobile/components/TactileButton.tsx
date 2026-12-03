import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { FONTS } from '@/theme/tokens';

interface TactileButtonProps {
  label?: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'accent' | 'green' | 'danger' | 'neutral' | 'blue';
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: React.ReactNode;
}

export function TactileButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'neutral',
  icon,
  rightIcon,
  style,
  textStyle,
  children,
}: TactileButtonProps) {
  const { palette, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const colors = (() => {
    if (disabled && !loading) {
      return {
        bg: palette.swan,
        border: palette.swan,
        text: palette.hare,
      };
    }
    switch (variant) {
      case 'accent':
        return isDark
          ? { bg: '#BA6012', border: '#8F460A', text: '#FFFFFF' }
          : { bg: '#FF9428', border: '#D9730D', text: '#FFFFFF' };
      case 'green':
        return isDark
          ? { bg: '#36821B', border: '#255C12', text: '#FFFFFF' }
          : { bg: '#58CC02', border: '#58A700', text: '#FFFFFF' };
      case 'danger':
        return isDark
          ? { bg: '#BD3535', border: '#8F2424', text: '#FFFFFF' }
          : { bg: '#FF4B4B', border: '#EA2B2B', text: '#FFFFFF' };
      case 'primary':
        return isDark
          ? { bg: '#31456B', border: '#22314D', text: '#FFFFFF' }
          : { bg: '#3F5783', border: '#2C3E60', text: '#FFFFFF' };
      case 'blue':
        return isDark
          ? { bg: '#163447', border: '#1CB0F6', text: '#84D8FF' }
          : { bg: '#DDF4FF', border: '#1CB0F6', text: '#1899D6' };
      default:
        return isDark
          ? { bg: '#1C2C33', border: '#2B3F49', text: '#F1F5F9' }
          : { bg: '#FFFFFF', border: '#E5E5E5', text: '#4B4B4B' };
    }
  })();

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          borderBottomWidth: disabled ? 2 : pressed ? 2 : 4,
          transform: [{ translateY: pressed && !disabled ? 2 : 0 }],
          opacity: loading ? 0.9 : 1,
        },
        style,
      ]}
    >
      {children ? (
        children
      ) : (
        <View style={styles.row}>
          {loading ? (
            <ActivityIndicator size="small" color={colors.text} />
          ) : (
            icon
          )}
          {label ? (
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              style={[
                styles.label,
                { color: colors.text, fontFamily: FONTS.bodyExtraBold },
                textStyle,
              ]}
            >
              {label}
            </Text>
          ) : null}
          {rightIcon}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    flexShrink: 1,
  },
});
