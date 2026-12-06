import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, BookmarkPlus, Folder, Layers, Play, Share2 } from 'lucide-react-native';
import { TactileButton } from '@/components/TactileButton';
import { useTheme } from '@/context/ThemeContext';
import {
  fetchSharedItem,
  importSharedItem,
  type SharedItemRecord,
} from '@/lib/shareService';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { FONTS } from '@/theme/tokens';

export default function SharedItemScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const { palette, resolvedTheme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [item, setItem] = useState<SharedItemRecord | null>(null);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchSharedItem(code ?? '');
        if (!cancelled) {
          if (!res) {
            setError('Shared quiz or folder not found. Check the link or code and try again.');
          } else {
            setItem(res);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load shared item.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [code]);

  const handleImport = async (andPlay: boolean) => {
    if (!item || importing) return;
    setImporting(true);
    try {
      const { importedDecks } = await importSharedItem(item);
      playCorrect();
      if (andPlay && importedDecks.length === 1) {
        router.replace(`/quiz/${importedDecks[0].id}`);
      } else if (andPlay && importedDecks.length > 1) {
        const ids = importedDecks.map((d) => d.id).join(',');
        const title = encodeURIComponent(`${item.title} (All)`);
        router.replace(`/quiz/combined?decks=${encodeURIComponent(ids)}&title=${title}`);
      } else {
        router.replace('/library');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import shared item.');
      setImporting(false);
    }
  };

  const deck = item?.kind === 'deck' ? item.payload.deck : undefined;
  const folderDecks = item?.kind === 'folder' ? item.payload.decks ?? [] : [];
  const totalQuestions =
    item?.kind === 'deck'
      ? deck?.questions.length ?? 0
      : folderDecks.reduce((sum, d) => sum + (d.questions?.length ?? 0), 0);

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: resolvedTheme === 'dark' ? '#0D171C' : palette.polar,
      }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable
          onPress={() => {
            playClick();
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/library');
            }
          }}
          style={styles.backRow}
        >
          <ArrowLeft size={16} color={palette.wolf} strokeWidth={2.5} />
          <Text
            style={{
              color: palette.wolf,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 13,
              textTransform: 'uppercase',
            }}
          >
            Back
          </Text>
        </Pressable>

        {loading ? (
          <View style={[styles.card, { backgroundColor: palette.snow, borderColor: palette.swan }]}>
            <View style={{ alignItems: 'center', paddingVertical: 28, gap: 12 }}>
              <ActivityIndicator size="large" color={palette.blue} />
              <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyExtraBold, fontSize: 12 }}>
                LOADING SHARED ITEM...
              </Text>
            </View>
          </View>
        ) : error || !item ? (
          <View
            style={[
              styles.card,
              {
                backgroundColor: palette.snow,
                borderColor: palette.swan,
                alignItems: 'center',
              },
            ]}
          >
            <Image
              source={require('../../assets/images/penguin-confused.png')}
              style={{ width: 88, height: 88 }}
              resizeMode="contain"
            />
            <Text style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 20 }}>
              Share Link Unavailable
            </Text>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyMedium,
                fontSize: 13,
                textAlign: 'center',
              }}
            >
              {error ?? 'We could not find a quiz or folder for that code.'}
            </Text>
            <TactileButton
              label="Go to Import"
              variant="blue"
              onPress={() => router.replace('/(tabs)/import?tab=import')}
            />
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: palette.snow, borderColor: palette.swan }]}>
            <View style={{ alignItems: 'center', gap: 8 }}>
              <Image
                source={require('../../assets/images/penguin-happy.png')}
                style={{ width: 76, height: 76 }}
                resizeMode="contain"
              />
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: palette.blueTint,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  },
                ]}
              >
                {item.kind === 'folder' ? (
                  <Folder size={13} color={palette.blueDark} strokeWidth={2.5} />
                ) : (
                  <Share2 size={13} color={palette.blueDark} strokeWidth={2.5} />
                )}
                <Text
                  style={{
                    color: palette.blueDark,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 11,
                    textTransform: 'uppercase',
                  }}
                >
                  Shared {item.kind === 'folder' ? 'Folder' : 'Quiz'}
                </Text>
              </View>
              <Text
                style={{
                  color: palette.brandPrimary,
                  fontFamily: FONTS.display,
                  fontSize: 22,
                  textAlign: 'center',
                }}
              >
                {item.title}
              </Text>
              {deck?.description ? (
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyMedium,
                    fontSize: 13,
                    textAlign: 'center',
                  }}
                >
                  {deck.description}
                </Text>
              ) : null}

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                {item.kind === 'folder' && (
                  <View style={[styles.badge, { backgroundColor: palette.polar }]}>
                    <Text style={{ color: palette.eel, fontFamily: FONTS.bodyExtraBold, fontSize: 11 }}>
                      {folderDecks.length} {folderDecks.length === 1 ? 'QUIZ' : 'QUIZZES'}
                    </Text>
                  </View>
                )}
                <View style={[styles.badge, { backgroundColor: palette.greenTint }]}>
                  <Text
                    style={{
                      color: palette.greenDark,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 11,
                    }}
                  >
                    {totalQuestions} {totalQuestions === 1 ? 'QUESTION' : 'QUESTIONS'}
                  </Text>
                </View>
              </View>
            </View>

            {item.kind === 'folder' && folderDecks.length > 0 && (
              <View
                style={{
                  borderWidth: 2,
                  borderColor: palette.swan,
                  backgroundColor: palette.polar,
                  borderRadius: 14,
                  padding: 12,
                  gap: 8,
                }}
              >
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 11,
                    textTransform: 'uppercase',
                  }}
                >
                  Included Quizzes
                </Text>
                {folderDecks.map((d, idx) => (
                  <View
                    key={`${d.title}-${idx}`}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderWidth: 1,
                      borderColor: palette.swan,
                      backgroundColor: palette.snow,
                      borderRadius: 10,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      gap: 8,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                      <Layers size={15} color={palette.blue} />
                      <Text
                        numberOfLines={1}
                        style={{
                          color: palette.eel,
                          fontFamily: FONTS.bodyBold,
                          fontSize: 13,
                          flex: 1,
                        }}
                      >
                        {d.title}
                      </Text>
                    </View>
                    <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyExtraBold, fontSize: 11 }}>
                      {d.questions?.length ?? 0} Qs
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={{ gap: 10, marginTop: 4 }}>
              <TactileButton
                label="Import to Library"
                variant="blue"
                loading={importing}
                disabled={importing}
                onPress={() => void handleImport(false)}
                icon={<BookmarkPlus size={16} color="#FFFFFF" strokeWidth={2.5} />}
              />
              {(item.kind === 'deck' || folderDecks.length > 0) && (
                <TactileButton
                  label="Import & Play"
                  variant="green"
                  loading={importing}
                  disabled={importing}
                  onPress={() => void handleImport(true)}
                  icon={<Play size={16} color="#FFFFFF" fill="#FFFFFF" />}
                />
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  card: {
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
});
