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

      <View style={{ gap: 10 }}>
        {choices.map((choice, idx) => {
          const isHintDisabled = disabledChoices.includes(choice);
          const isSelected = selected === choice;
          const isCorrect =
            showFeedback &&
            correctAnswer?.trim().toLowerCase() === choice.trim().toLowerCase();
          const isWrongSelection = showFeedback && isSelected && !isCorrect;

          let bg = palette.snow;
          let border = palette.swan;
          let textColor = palette.eel;

          if (isCorrect) {
            bg = palette.greenTint;
            border = palette.green;
            textColor = palette.greenDark;
          } else if (isWrongSelection) {
            bg = palette.redTint;
            border = palette.red;
            textColor = palette.redDark;
          } else if (isSelected) {
            bg = palette.blueTint;
            border = palette.blue;
            textColor = palette.blueDark;
          } else if (isHintDisabled) {
            bg = palette.polar;
            border = palette.swan;
            textColor = palette.hare;
          }

          return (
            <Pressable
              key={`${idx}-${choice}`}
              disabled={disabled || isHintDisabled}
              onPress={() => {
                playClick();
                onSelect(choice);
              }}
              style={[
                styles.optionBtn,
                {
                  backgroundColor: bg,
                  borderColor: border,
                  opacity: isHintDisabled ? 0.5 : 1,
                },
              ]}
            >
              <View style={[styles.badge, { borderColor: border }]}>
                <Text
                  style={{
                    color: textColor,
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
                  fontSize: 15,
                  flex: 1,
                  textDecorationLine: isHintDisabled ? 'line-through' : 'none',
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
    gap: 12,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  badge: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
