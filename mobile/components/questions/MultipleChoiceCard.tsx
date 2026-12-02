import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import { FONTS } from '@/theme/tokens';

interface MultipleChoiceCardProps {
  question: string;
  choices: string[];
  selected: string;
  onSelect: (choice: string) => void;
  disabled: boolean;
  correctAnswer?: string;
  showFeedback: boolean;
  disabledChoices?: string[];
}

export function MultipleChoiceCard({
  question,
  choices,
  selected,
  onSelect,
  disabled,
  correctAnswer,
  showFeedback,
  disabledChoices = [],
}: MultipleChoiceCardProps) {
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
        {choices.map((choice, idx) => {
          const isHintDisabled = disabledChoices.includes(choice);
          const isSelected = selected === choice;
          const primaryCorrect = correctAnswer?.split('|')[0].trim().toLowerCase();
          const isCorrect =
            showFeedback &&
            primaryCorrect === choice.trim().toLowerCase();
          const isWrongSelection = showFeedback && isSelected && !isCorrect;

          let bg = isDark ? '#1C2C33' : '#FFFFFF';
          let border = isDark ? '#2B3F49' : '#E5E5E5';
          let textColor = isDark ? '#F1F5F9' : '#4B4B4B';
          let badgeBg = isDark ? '#131F24' : '#FFFFFF';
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
              key={`${idx}-${choice}`}
              disabled={disabled || isHintDisabled}
              onPress={() => {
                playClick();
                onSelect(choice);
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
                  {idx + 1}
                </Text>
              </View>
              <Text
                style={{
                  color: textColor,
                  fontFamily: FONTS.bodyBold,
                  fontSize: 17,
                  lineHeight: 23,
                  flex: 1,
                  textDecorationLine:
                    isHintDisabled && !showFeedback ? 'line-through' : 'none',
                }}
              >
                {choice}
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
    gap: 16,
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  badge: {
    width: 32,
    height: 32,
    borderWidth: 2,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
