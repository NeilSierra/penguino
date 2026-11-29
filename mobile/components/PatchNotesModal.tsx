import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { RELEASE_NOTES } from '@/lib/shared/changelog';
import { playClick } from '@/lib/soundEffects';
import { FONTS } from '@/theme/tokens';

interface PatchNotesModalProps {
  visible: boolean;
  onClose: () => void;
}

export function PatchNotesModal({ visible, onClose }: PatchNotesModalProps) {
  const { palette } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                { color: palette.brandPrimary, fontFamily: FONTS.display },
              ]}
            >
              Patch Notes
            </Text>
            <Pressable
              onPress={() => {
                playClick();
                onClose();
              }}
              style={styles.closeBtn}
            >
              <X size={20} color={palette.wolf} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {RELEASE_NOTES.map((note) => (
              <View
                key={note.version}
                style={[
                  styles.releaseCard,
                  { backgroundColor: palette.polar, borderColor: palette.swan },
                ]}
              >
                <View style={styles.releaseHeader}>
                  <Text
                    style={{
                      color: palette.brandAccentDark,
                      fontFamily: FONTS.display,
                      fontSize: 17,
                    }}
                  >
                    {note.version}
                  </Text>
                  <Text
                    style={{
                      color: palette.wolf,
                      fontFamily: FONTS.bodyBold,
                      fontSize: 12,
                    }}
                  >
                    {note.date}
                  </Text>
                </View>
                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyBold,
                    fontSize: 13,
                    marginBottom: 8,
                  }}
                >
                  {note.summary}
                </Text>

                {note.added?.map((item, i) => (
                  <Text key={`a-${i}`} style={[styles.bullet, { color: palette.wolf }]}>
                    + {item}
                  </Text>
                ))}
                {note.changed?.map((item, i) => (
                  <Text key={`c-${i}`} style={[styles.bullet, { color: palette.wolf }]}>
                    • {item}
                  </Text>
                ))}
                {note.fixed?.map((item, i) => (
                  <Text key={`f-${i}`} style={[styles.bullet, { color: palette.wolf }]}>
                    ✓ {item}
                  </Text>
                ))}
              </View>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 44, 96, 0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    borderRadius: 20,
    borderWidth: 2,
    borderBottomWidth: 6,
    padding: 18,
    maxHeight: '84%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  releaseCard: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  releaseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  bullet: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3,
  },
});
