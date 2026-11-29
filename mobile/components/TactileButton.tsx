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
  const { palette } = useTheme();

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
        return { bg: palette.brandAccent, border: palette.brandAccentDark, text: '#FFFFFF' };
      case 'green':
        return { bg: palette.green, border: palette.greenDark, text: '#FFFFFF' };
      case 'danger':
        return { bg: palette.red, border: palette.redDark, text: '#FFFFFF' };
      case 'primary':
        return { bg: '#3F5783', border: '#2C3E60', text: '#FFFFFF' };
      case 'blue':
        return { bg: palette.blueTint, border: palette.blue, text: palette.blueDark };
      default:
        return { bg: palette.snow, border: palette.swan, text: palette.eel };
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
          borderBottomWidth: pressed && !disabled ? 2 : 5,
          transform: [{ translateY: pressed && !disabled ? 3 : 0 }],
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
    borderRadius: 14,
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
    letterSpacing: 0.5,
  },
});
