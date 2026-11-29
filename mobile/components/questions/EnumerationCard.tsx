import React from 'react';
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
}

export function EnumerationCard({
  question,
  values,
  onChange,
  onSubmit,
  disabled,
  showFeedback,
  matchedItems,
}: EnumerationCardProps) {
  const { palette } = useTheme();

  return (
    <View style={{ gap: 12 }}>
      <Text
        style={{
          color: palette.eel,
          fontFamily: FONTS.display,
          fontSize: 21,
          lineHeight: 28,
        }}
      >
        {question}
      </Text>

      <Text
        style={{
          color: palette.purpleDark,
          fontFamily: FONTS.bodyExtraBold,
          fontSize: 11,
          textTransform: 'uppercase',
        }}
      >
        Provide {values.length} item{values.length === 1 ? '' : 's'} (any order)
      </Text>

      <View style={{ gap: 10 }}>
        {values.map((val, idx) => {
          const matched = matchedItems?.[idx];
          const borderColor = showFeedback
            ? matched
              ? palette.green
              : palette.red
            : palette.swan;
          const bgColor = showFeedback
            ? matched
              ? palette.greenTint
              : palette.redTint
            : palette.polar;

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
                    fontSize: 13,
                  }}
                >
                  {idx + 1}
                </Text>
              </View>
              <TextInput
                value={val}
                editable={!disabled}
                onChangeText={(next) => onChange(idx, next)}
                onSubmitEditing={() => {
                  if (idx === values.length - 1 && values.some((v) => v.trim()) && !disabled) {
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
                    color: palette.eel,
                    fontFamily: FONTS.bodyBold,
                  },
                ]}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  numBadge: {
    width: 34,
    height: 34,
    borderWidth: 2,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
});
