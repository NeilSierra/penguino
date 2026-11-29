import React, { useRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { FONTS } from '@/theme/tokens';

interface EnumerationCardProps {
  question: string;
  values: string[];
  onChange: (index: number, val: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  showFeedback: boolean;
  matchedItems?: boolean[];
  strictMode?: boolean;
}

export function EnumerationCard({
  question,
  values,
  onChange,
  onSubmit,
  disabled,
  showFeedback,
  matchedItems,
  strictMode = false,
}: EnumerationCardProps) {
  const { palette, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const inputRefs = useRef<(React.ComponentRef<typeof TextInput> | null)[]>([]);

  return (
    <View style={{ gap: 14 }}>
      <Text
        style={{
          color: palette.eel,
          fontFamily: FONTS.display,
          fontSize: 24,
          lineHeight: 32,
        }}
      >
        {question}
      </Text>

      <View style={{ gap: 10 }}>
        {values.map((val, idx) => {
          const matched = matchedItems?.[idx];
          const borderColor = showFeedback
            ? matched
              ? '#58CC02'
              : '#FF4B4B'
            : palette.swan;
          const bgColor = showFeedback
            ? matched
              ? isDark
                ? '#1F3A14'
                : '#D7FFB8'
              : isDark
              ? '#3B191B'
              : '#FFDFE0'
            : palette.polar;
          const textColor = showFeedback
            ? matched
              ? isDark
                ? '#89E219'
                : '#58A700'
              : isDark
              ? '#FF7A7A'
              : '#EA2B2B'
            : palette.eel;

          return (
            <View key={idx} style={styles.row}>
              <View
                style={[
                  styles.numBadge,
                  { backgroundColor: palette.snow, borderColor: palette.swan },
                ]}
              >
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 14,
                  }}
                >
                  {idx + 1}
                </Text>
              </View>
              <TextInput
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                value={val}
                editable={!disabled}
                onChangeText={(next) => onChange(idx, next)}
                returnKeyType={idx < values.length - 1 ? 'next' : 'done'}
                onSubmitEditing={() => {
                  if (idx < values.length - 1) {
                    inputRefs.current[idx + 1]?.focus();
                  } else if (values.some((v) => v.trim()) && !disabled) {
                    onSubmit();
                  }
                }}
                placeholder={`Item ${idx + 1}`}
                placeholderTextColor={palette.hare}
                style={[
                  styles.input,
                  {
                    backgroundColor: bgColor,
                    borderColor,
                    color: textColor,
                    fontFamily: FONTS.bodyBold,
                  },
                ]}
              />
            </View>
          );
        })}
      </View>

      <Text
        style={{
          color: palette.wolf,
          fontFamily: FONTS.bodyBold,
          fontSize: 12,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
        }}
      >
        Any order accepted · Partial credit enabled · {strictMode ? 'Strict' : 'Lenient'} spelling
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  numBadge: {
    width: 36,
    height: 36,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
});
