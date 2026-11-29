import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Sparkles, Upload } from 'lucide-react-native';
import { CsvImporter } from '@/components/CsvImporter';
import { PromptBuilder } from '@/components/PromptBuilder';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import { FONTS } from '@/theme/tokens';

export default function ImportScreen() {
  const { palette } = useTheme();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'import' | 'prompt'>('import');

  useEffect(() => {
    if (params.tab === 'prompt') setTab('prompt');
  }, [params.tab]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.snow }}
      contentContainerStyle={styles.container}
    >
      <View>
        <Text
          style={{
            color: palette.orangeDark,
            fontFamily: FONTS.display,
            fontSize: 26,
          }}
        >
          Import & AI Prompt
        </Text>
        <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 13 }}>
          Generate a quiz JSON with AI or import a .json / .csv file directly.
        </Text>
      </View>

      <View
        style={[
          styles.tabBar,
          { backgroundColor: palette.polar, borderColor: palette.swan },
        ]}
      >
        <Pressable
          onPress={() => {
            playClick();
            setTab('import');
          }}
          style={[styles.tabBtn, tab === 'import' && { backgroundColor: palette.snow }]}
        >
          <Upload
            size={15}
            color={tab === 'import' ? palette.brandAccentDark : palette.wolf}
          />
          <Text
            style={{
              color: tab === 'import' ? palette.brandAccentDark : palette.wolf,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 12,
            }}
          >
            IMPORT QUIZ
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            playClick();
            setTab('prompt');
          }}
          style={[styles.tabBtn, tab === 'prompt' && { backgroundColor: palette.snow }]}
        >
          <Sparkles
            size={15}
            color={tab === 'prompt' ? palette.blueDark : palette.wolf}
          />
          <Text
            style={{
              color: tab === 'prompt' ? palette.blueDark : palette.wolf,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 12,
            }}
          >
            AI PROMPT
          </Text>
        </Pressable>
      </View>

      {tab === 'import' ? <CsvImporter /> : <PromptBuilder />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 36,
    gap: 16,
  },
  tabBar: {
    flexDirection: 'row',
    borderWidth: 2,
    borderRadius: 14,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 42,
    borderRadius: 10,
  },
});
