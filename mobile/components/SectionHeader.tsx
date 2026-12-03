import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { FONTS } from '@/theme/tokens';

interface SectionHeaderProps {
  icon: React.ReactNode;
  iconBgColor?: string;
  title: string;
  subtitle?: string;
  count?: number;
  action?: React.ReactNode;
}

export function SectionHeader({
  icon,
  iconBgColor,
  title,
  subtitle,
  count,
  action,
}: SectionHeaderProps) {
  const { palette } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <View
          style={[
            styles.badge,
            { backgroundColor: iconBgColor ?? palette.brandPrimaryTint },
          ]}
        >
          {icon}
        </View>
        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={{
              color: palette.eel,
              fontFamily: FONTS.display,
              fontSize: 19,
            }}
          >
            {title}
            {count !== undefined ? ` (${count})` : ''}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={1}
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyBold,
                fontSize: 12,
              }}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {action ? <View style={{ flexShrink: 0 }}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
