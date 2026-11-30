import React from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Sparkles, X } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { RELEASE_NOTES } from '@/lib/shared/changelog';
import { playClick } from '@/lib/soundEffects';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

interface PatchNotesModalProps {
  visible: boolean;
  onClose: () => void;
}

export function PatchNotesModal({ visible, onClose }: PatchNotesModalProps) {
  const { palette, resolvedTheme } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: palette.swan }]}>
            <View style={styles.headerLeft}>
              <Image
                source={require('../assets/images/penguin-happy.png')}
                style={styles.mascot}
                resizeMode="contain"
              />
              <View>
                <Text
                  style={{
                    color: palette.brandPrimary,
                    fontFamily: FONTS.display,
                    fontSize: 20,
                  }}
                >
                  Patch Notes
                </Text>
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyBold,
                    fontSize: 12,
                  }}
                >
                  What&apos;s new in Penguino
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => {
                playClick();
                onClose();
              }}
              style={[
                styles.closeBtn,
                {
                  backgroundColor: resolvedTheme === 'dark' ? palette.polar : palette.snow,
                  borderColor: palette.swan,
                },
              ]}
            >
              <X size={18} color={palette.wolf} strokeWidth={2.5} />
            </Pressable>
          </View>

          {/* Scrollable Releases */}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={{ gap: 14, paddingBottom: 16 }}
            showsVerticalScrollIndicator
            nestedScrollEnabled
          >
            {RELEASE_NOTES.map((note, idx) => (
              <View
                key={note.version}
                style={[
                  styles.releaseCard,
                  { backgroundColor: palette.polar, borderColor: palette.swan },
                ]}
              >
                <View style={styles.releaseHead}>
                  <View style={styles.badgeRow}>
                    <View style={[styles.versionBadge, { backgroundColor: palette.blueTint }]}>
                      <Sparkles
                        size={12}
                        color={resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6'}
                        strokeWidth={2.5}
                      />
                      <Text
                        style={{
                          color: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
                          fontFamily: FONTS.bodyExtraBold,
                          fontSize: 11,
                          textTransform: 'uppercase',
                        }}
                      >
                        {note.version}
                      </Text>
                    </View>
                    {idx === 0 && (
                      <View style={[styles.latestBadge, { backgroundColor: palette.greenTint }]}>
                        <Text
                          style={{
                            color: palette.greenDark,
                            fontFamily: FONTS.bodyExtraBold,
                            fontSize: 10,
                            textTransform: 'uppercase',
                          }}
                        >
                          Latest
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 11 }}>
                    {note.date}
                  </Text>
                </View>

                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyBold,
                    fontSize: 13,
                    marginTop: 6,
                    marginBottom: 8,
                  }}
                >
                  {note.summary}
                </Text>

                <View style={{ gap: 10 }}>
                  {note.added && note.added.length > 0 && (
                    <View style={{ gap: 4 }}>
                      <View style={[styles.catBadge, { backgroundColor: palette.greenTint }]}>
                        <Text
                          style={{
                            color: palette.greenDark,
                            fontFamily: FONTS.bodyExtraBold,
                            fontSize: 10,
                            textTransform: 'uppercase',
                          }}
                        >
                          Added
                        </Text>
                      </View>
                      {note.added.map((item, i) => (
                        <Text
                          key={`a-${i}`}
                          style={[
                            styles.itemText,
                            { color: resolvedTheme === 'dark' ? '#CBD5E1' : '#4B4B4B' },
                          ]}
                        >
                          • {item}
                        </Text>
                      ))}
                    </View>
                  )}

                  {note.changed && note.changed.length > 0 && (
                    <View style={{ gap: 4 }}>
                      <View style={[styles.catBadge, { backgroundColor: palette.blueTint }]}>
                        <Text
                          style={{
                            color: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
                            fontFamily: FONTS.bodyExtraBold,
                            fontSize: 10,
                            textTransform: 'uppercase',
                          }}
                        >
                          Changed
                        </Text>
                      </View>
                      {note.changed.map((item, i) => (
                        <Text
                          key={`c-${i}`}
                          style={[
                            styles.itemText,
                            { color: resolvedTheme === 'dark' ? '#CBD5E1' : '#4B4B4B' },
                          ]}
                        >
                          • {item}
                        </Text>
                      ))}
                    </View>
                  )}

                  {note.fixed && note.fixed.length > 0 && (
                    <View style={{ gap: 4 }}>
                      <View style={[styles.catBadge, { backgroundColor: palette.yellowTint }]}>
                        <Text
                          style={{
                            color: resolvedTheme === 'dark' ? '#FFC800' : '#E5A400',
                            fontFamily: FONTS.bodyExtraBold,
                            fontSize: 10,
                            textTransform: 'uppercase',
                          }}
                        >
                          Fixed
                        </Text>
                      </View>
                      {note.fixed.map((item, i) => (
                        <Text
                          key={`f-${i}`}
                          style={[
                            styles.itemText,
                            { color: resolvedTheme === 'dark' ? '#CBD5E1' : '#4B4B4B' },
                          ]}
                        >
                          • {item}
                        </Text>
                      ))}
                    </View>
                  )}

                  {note.removed && note.removed.length > 0 && (
                    <View style={{ gap: 4 }}>
                      <View style={[styles.catBadge, { backgroundColor: palette.redTint }]}>
                        <Text
                          style={{
                            color: palette.redDark,
                            fontFamily: FONTS.bodyExtraBold,
                            fontSize: 10,
                            textTransform: 'uppercase',
                          }}
                        >
                          Removed
                        </Text>
                      </View>
                      {note.removed.map((item, i) => (
                        <Text
                          key={`r-${i}`}
                          style={[
                            styles.itemText,
                            { color: resolvedTheme === 'dark' ? '#CBD5E1' : '#4B4B4B' },
                          ]}
                        >
                          • {item}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Footer */}
          <View style={[styles.footer, { borderTopColor: palette.swan }]}>
            <TactileButton
              label="Got It"
              variant="primary"
              onPress={() => {
                playClick();
                onClose();
              }}
            />
          </View>
        </View>
      </View>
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
    width: '100%',
    maxHeight: '86%',
    borderRadius: 20,
    borderWidth: 2,
    borderBottomWidth: 6,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mascot: {
    width: 40,
    height: 40,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  releaseCard: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 14,
  },
  releaseHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  versionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  latestBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  catBadge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  itemText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    lineHeight: 18,
    paddingLeft: 4,
  },
  footer: {
    borderTopWidth: 2,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
});
