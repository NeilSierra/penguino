import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { FONTS } from '@/theme/tokens';

interface IdentificationCardProps {
  question: string;
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  strictMode: boolean;
  showFeedback: boolean;
  isCorrect?: boolean;
}

export function IdentificationCard({
  question,
  value,
  onChange,
  onSubmit,
  disabled,
  strictMode,
  showFeedback,
  isCorrect,
}: IdentificationCardProps) {
  const { palette } = useTheme();

  const borderColor = showFeedback
    ? isCorrect
      ? palette.green
      : palette.red
    : palette.swan;

  const bgColor = showFeedback
    ? isCorrect
      ? palette.greenTint
      : palette.redTint
    : palette.polar;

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

      <TextInput
        value={value}
        editable={!disabled}
        onChangeText={onChange}
        onSubmitEditing={() => {
          if (value.trim() && !disabled) onSubmit();
        }}
        returnKeyType="done"
        placeholder="Type your answer here..."
        placeholderTextColor={palette.hare}
        style={[
          styles.input,
          {
            backgroundColor: bgColor,
            borderColor,
            color: palette.eel,
            fontFamily: FONTS.bodyExtraBold,
          },
        ]}
      />

      <Text
        style={{
          color: palette.wolf,
          fontFamily: FONTS.bodyExtraBold,
          fontSize: 11,
          textTransform: 'uppercase',
        }}
      >
        {strictMode
          ? 'Strict checking ON — exact spelling & case required'
          : 'Lenient checking ON — minor typos forgiven'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
});
