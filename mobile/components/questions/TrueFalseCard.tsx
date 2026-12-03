import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import { FONTS } from '@/theme/tokens';

interface TrueFalseCardProps {
  question: string;
  selected: string;
  onSelect: (choice: 'True' | 'False') => void;
  disabled: boolean;
  correctAnswer?: string;
  showFeedback: boolean;
  disabledChoices?: string[];
}

const OPTIONS: Array<{ value: 'True' | 'False'; shortcut: string }> = [
  { value: 'True', shortcut: '1' },
  { value: 'False', shortcut: '2' },
];

export function TrueFalseCard({
  question,
  selected,
  onSelect,
  disabled,
  correctAnswer,
  showFeedback,
  disabledChoices = [],
}: TrueFalseCardProps) {
  const { palette, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <View style={{ gap: 16 }}>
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

      <View style={{ gap: 12 }}>
        {OPTIONS.map(({ value, shortcut }) => {
          const isHintDisabled = disabledChoices.includes(value);
          const isSelected = selected.trim().toLowerCase() === value.toLowerCase();
          const isCorrect =
            showFeedback &&
            correctAnswer?.trim().toLowerCase() === value.toLowerCase();
          const isWrongSelection = showFeedback && isSelected && !isCorrect;

          let bg = isDark ? '#1C2C33' : '#FFFFFF';
          let border = isDark ? '#2B3F49' : '#E5E5E5';
          let textColor = isDark ? '#F1F5F9' : '#4B4B4B';
          const badgeBg = isDark ? '#131F24' : '#FFFFFF';
          let badgeBorder = border;
          let badgeText = isDark ? '#9BB0BC' : '#777777';

          if (isCorrect) {
            bg = isDark ? '#1F3A14' : '#D7FFB8';
            border = '#58CC02';
            textColor = isDark ? '#89E219' : '#58A700';
            badgeBorder = '#58CC02';
            badgeText = textColor;
          } else if (isWrongSelection) {
            bg = isDark ? '#3B191B' : '#FFDFE0';
            border = '#FF4B4B';
            textColor = isDark ? '#FF7A7A' : '#EA2B2B';
            badgeBorder = '#FF4B4B';
            badgeText = textColor;
          } else if (isSelected) {
            bg = isDark ? '#163447' : '#DDF4FF';
            border = isDark ? '#1CB0F6' : '#84D8FF';
            textColor = isDark ? '#84D8FF' : '#1899D6';
            badgeBorder = border;
            badgeText = textColor;
          }

          return (
            <Pressable
              key={value}
              disabled={disabled || isHintDisabled}
              onPress={() => {
                playClick();
                onSelect(value);
              }}
              style={({ pressed }) => [
                styles.optionBtn,
                {
                  backgroundColor: bg,
                  borderColor: border,
                  borderBottomWidth: pressed && !disabled && !isHintDisabled ? 2 : 3,
                  transform: [{ translateY: pressed && !disabled && !isHintDisabled ? 1 : 0 }],
                  opacity: isHintDisabled && !showFeedback ? 0.5 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.badge,
                  { backgroundColor: badgeBg, borderColor: badgeBorder },
                ]}
              >
                <Text
                  style={{
                    color: badgeText,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                  }}
                >
                  {shortcut}
                </Text>
              </View>
              {value === 'True' ? (
                <Check size={20} color={textColor} strokeWidth={2.75} />
              ) : (
                <X size={20} color={textColor} strokeWidth={2.75} />
              )}
              <Text
                style={{
                  color: textColor,
                  fontFamily: FONTS.bodyBold,
                  fontSize: 17,
                  lineHeight: 23,
                  flex: 1,
                }}
              >
                {value}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 2,
  },
  badge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
