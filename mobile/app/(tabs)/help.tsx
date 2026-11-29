import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Play, Sparkles, Upload, WifiOff } from 'lucide-react-native';
import { PatchNotesModal } from '@/components/PatchNotesModal';
import { TactileButton } from '@/components/TactileButton';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import { APP_VERSION } from '@/lib/version';
import { FONTS } from '@/theme/tokens';

export default function HelpScreen() {
  const { palette } = useTheme();
  const [showNotes, setShowNotes] = useState(false);

  const steps = [
    {
      icon: Sparkles,
      color: palette.blueDark,
      title: '1. Generate JSON',
      desc: 'Open Import → AI Prompt to copy a study prompt for your notes.',
    },
    {
      icon: Upload,
      color: palette.orangeDark,
      title: '2. Import Deck',
      desc: 'Pick a .json or .csv file or paste the AI output to save it offline.',
    },
    {
      icon: Play,
      color: palette.greenDark,
      title: '3. Play & Review',
      desc: 'Study with Quiz modes, Hints, or Flashcard Review anytime.',
    },
    {
      icon: WifiOff,
      color: palette.purpleDark,
      title: '4. Offline Ready',
      desc: 'Everything works offline; changes auto-sync to Supabase when online.',
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.snow }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: palette.orangeDark,
              fontFamily: FONTS.display,
              fontSize: 26,
            }}
          >
            Help
          </Text>
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 13 }}>
            Quick guide for Penguino Mobile.
          </Text>
        </View>
        <TactileButton
          label={`Notes (${APP_VERSION})`}
          onPress={() => {
            playClick();
            setShowNotes(true);
          }}
          style={{ paddingHorizontal: 12 }}
          textStyle={{ fontSize: 11 }}
        />
      </View>

      {steps.map((s) => {
        const Icon = s.icon;
        return (
          <View
            key={s.title}
            style={[
              styles.card,
              { backgroundColor: palette.polar, borderColor: palette.swan },
            ]}
          >
            <Icon size={20} color={s.color} />
            <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 17 }}>
              {s.title}
            </Text>
            <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyMedium, fontSize: 13 }}>
              {s.desc}
            </Text>
          </View>
        );
      })}

      <PatchNotesModal visible={showNotes} onClose={() => setShowNotes(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 36, gap: 12 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 4,
  },
  card: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
});
