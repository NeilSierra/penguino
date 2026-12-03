import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { PenLine, Sparkles, Upload } from 'lucide-react-native';
import { CsvImporter } from '@/components/CsvImporter';
import { PromptBuilder } from '@/components/PromptBuilder';
import { QuizMaker } from '@/components/QuizMaker';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import { FONTS } from '@/theme/tokens';

type CreateTab = 'maker' | 'import' | 'prompt';

export default function CreateScreen() {
  const { palette, resolvedTheme } = useTheme();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<CreateTab>('maker');

  useEffect(() => {
    if (params.tab === 'import' || params.tab === 'prompt' || params.tab === 'maker') {
      setTab(params.tab);
    }
  }, [params.tab]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: resolvedTheme === 'dark' ? '#0D171C' : palette.polar }}
      contentContainerStyle={styles.container}
    >
      <View>
        <Text
          style={{
            color: palette.brandPrimary,
            fontFamily: FONTS.display,
            fontSize: 26,
          }}
        >
          Create Quiz
        </Text>
        <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 13 }}>
          Build a quiz from scratch, import a file, or generate with AI.
        </Text>
      </View>

      <View
        style={[
          styles.tabBar,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <Pressable
          onPress={() => {
            playClick();
            setTab('maker');
          }}
          style={[styles.tabBtn, tab === 'maker' && { backgroundColor: palette.greenTint }]}
        >
          <PenLine
            size={14}
            color={tab === 'maker' ? palette.greenDark : palette.wolf}
          />
          <Text
            numberOfLines={1}
            style={{
              color: tab === 'maker' ? palette.greenDark : palette.wolf,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 11,
            }}
          >
            QUIZ MAKER
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            playClick();
            setTab('import');
          }}
          style={[styles.tabBtn, tab === 'import' && { backgroundColor: palette.orangeTint }]}
        >
          <Upload
            size={14}
            color={tab === 'import' ? palette.brandAccentDark : palette.wolf}
          />
          <Text
            numberOfLines={1}
            style={{
              color: tab === 'import' ? palette.brandAccentDark : palette.wolf,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 11,
            }}
          >
            IMPORT
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            playClick();
            setTab('prompt');
          }}
          style={[styles.tabBtn, tab === 'prompt' && { backgroundColor: palette.blueTint }]}
        >
          <Sparkles
            size={14}
            color={tab === 'prompt' ? palette.blueDark : palette.wolf}
          />
          <Text
            numberOfLines={1}
            style={{
              color: tab === 'prompt' ? palette.blueDark : palette.wolf,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 11,
            }}
          >
            AI PROMPT
          </Text>
        </Pressable>
      </View>

      {tab === 'maker' ? (
        <QuizMaker />
      ) : tab === 'import' ? (
        <CsvImporter />
      ) : (
        <PromptBuilder />
      )}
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
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 42,
    borderRadius: 10,
    paddingHorizontal: 6,
  },
});
