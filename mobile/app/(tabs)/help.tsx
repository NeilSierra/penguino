import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Play, Sparkles, Upload } from 'lucide-react-native';
import { PatchNotesModal } from '@/components/PatchNotesModal';
import { TactileButton } from '@/components/TactileButton';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import { APP_VERSION } from '@/lib/version';
import { FONTS } from '@/theme/tokens';

export default function HelpScreen() {
  const router = useRouter();
  const { palette, resolvedTheme } = useTheme();
  const [showNotes, setShowNotes] = useState(false);

  const steps = [
    {
      icon: Sparkles,
      color: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
      title: '1. Generate JSON',
      desc: 'Open Import → AI Prompt to copy a prompt for your study notes.',
    },
    {
      icon: Upload,
      color: resolvedTheme === 'dark' ? '#FF9428' : '#E07B00',
      title: '2. Import Deck',
      desc: 'Upload a .json or .csv file, or paste the output to save it locally.',
    },
    {
      icon: Play,
      color: resolvedTheme === 'dark' ? '#89E219' : '#58A700',
      title: '3. Play & Review',
      desc: 'Choose Practice or Exam mode in Library and review missed questions.',
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.snow }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.headerBlock}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: resolvedTheme === 'dark' ? '#FF9428' : '#E07B00',
                fontFamily: FONTS.display,
                fontSize: 26,
              }}
            >
              Help
            </Text>
            <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 13 }}>
              Quick guide and keyboard shortcuts for Penguino.
            </Text>
          </View>
          <TactileButton
            label={`Patch Notes (${APP_VERSION})`}
            onPress={() => {
              playClick();
              setShowNotes(true);
            }}
            style={{ paddingHorizontal: 14 }}
            textStyle={{ fontSize: 11, color: palette.brandPrimary }}
          />
        </View>
      </View>

      {/* Getting Started (3-Step Workflow inside one card) */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <Text
          style={{
            color: palette.brandPrimary,
            fontFamily: FONTS.display,
            fontSize: 18,
          }}
        >
          Getting Started
        </Text>

        <View style={{ gap: 10 }}>
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <View
                key={s.title}
                style={[
                  styles.stepBox,
                  { backgroundColor: palette.polar, borderColor: palette.swan },
                ]}
              >
                <Icon size={20} color={s.color} strokeWidth={2.5} />
                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 14,
                    marginTop: 4,
                  }}
                >
                  {s.title}
                </Text>
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyMedium,
                    fontSize: 12,
                    lineHeight: 17,
                  }}
                >
                  {s.desc}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <TactileButton
        label="Go to Import"
        variant="accent"
        onPress={() => {
          playClick();
          router.push('/import');
        }}
        icon={<Upload size={16} color="#FFFFFF" strokeWidth={2.5} />}
      />

      <PatchNotesModal visible={showNotes} onClose={() => setShowNotes(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 36, gap: 18 },
  headerBlock: { gap: 4 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sectionCard: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 18,
    gap: 14,
  },
  stepBox: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
});
