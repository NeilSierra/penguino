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
  const { palette, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const borderColor = showFeedback
    ? isCorrect
      ? '#58CC02'
      : '#FF4B4B'
    : palette.swan;

  const bgColor = showFeedback
    ? isCorrect
      ? isDark
        ? '#1F3A14'
        : '#D7FFB8'
      : isDark
      ? '#3B191B'
      : '#FFDFE0'
    : palette.polar;

  const textColor = showFeedback
    ? isCorrect
      ? isDark
        ? '#89E219'
        : '#58A700'
      : isDark
      ? '#FF7A7A'
      : '#EA2B2B'
    : palette.eel;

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

      <TextInput
        value={value}
        editable={!disabled}
        autoFocus={!disabled}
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
            color: textColor,
            fontFamily: FONTS.bodyBold,
          },
        ]}
      />

      <Text
        style={{
          color: palette.wolf,
          fontFamily: FONTS.bodyBold,
          fontSize: 12,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
        }}
      >
        {strictMode
          ? 'Strict checking ON — exact spelling & case required'
          : 'Lenient checking ON — minor typos & case differences forgiven'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 18,
  },
});
