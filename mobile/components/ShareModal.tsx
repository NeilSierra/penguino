import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Check, Copy, Folder, RotateCcw, Share2, X } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { createShareLink } from '@/lib/shareService';
import { playClick, playCorrect } from '@/lib/soundEffects';
import type { QuizDeck, QuizFolder } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { QrCodeView } from './QrCodeView';
import { TactileButton } from './TactileButton';

export type ShareTarget =
  | { kind: 'deck'; deck: QuizDeck }
  | { kind: 'folder'; folder: QuizFolder; decks: QuizDeck[] };

interface ShareModalProps {
  target: ShareTarget | null;
  onClose: () => void;
}

export function ShareModal({ target, onClose }: ShareModalProps) {
  const { user } = useAuth();
  const { palette, resolvedTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareData, setShareData] = useState<{ code: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const generate = async (currentTarget: ShareTarget) => {
    setLoading(true);
    setError(null);
    setShareData(null);
    setCopied(false);
    try {
      const res = await createShareLink({
        kind: currentTarget.kind,
        deck: currentTarget.kind === 'deck' ? currentTarget.deck : undefined,
        folder: currentTarget.kind === 'folder' ? currentTarget.folder : undefined,
        decks: currentTarget.kind === 'folder' ? currentTarget.decks : undefined,
        userId: user?.id ?? null,
      });
      setShareData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate share link.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!target) {
      setShareData(null);
      setError(null);
      setCopied(false);
      return;
    }
    void generate(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  if (!target) return null;

  const title = target.kind === 'deck' ? target.deck.title : target.folder.name;
  const subtitle =
    target.kind === 'deck'
      ? `Quiz · ${target.deck.questions.length} ${
          target.deck.questions.length === 1 ? 'question' : 'questions'
        }`
      : `Folder · ${target.decks.length} ${
          target.decks.length === 1 ? 'quiz' : 'quizzes'
        }`;

  const handleCopy = async () => {
    if (!shareData) return;
    await Clipboard.setStringAsync(shareData.url);
    playCorrect();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (!shareData) return;
    playClick();
    try {
      await Share.share({
        message: `Check out "${title}" on Penguino: ${shareData.url} (Code: ${shareData.code.toUpperCase()})`,
        url: shareData.url,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <Modal visible={Boolean(target)} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.card, { backgroundColor: palette.snow, borderColor: palette.swan }]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <View style={[styles.iconBox, { backgroundColor: palette.blueTint }]}>
                {target.kind === 'folder' ? (
                  <Folder size={20} color={palette.blueDark} strokeWidth={2.5} />
                ) : (
                  <Share2 size={20} color={palette.blueDark} strokeWidth={2.5} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 18 }}>
                  Share {target.kind === 'folder' ? 'Folder' : 'Quiz'}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}
                >
                  {title} · {subtitle}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => {
                playClick();
                onClose();
              }}
              hitSlop={8}
            >
              <X size={20} color={palette.wolf} />
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={palette.blue} />
              <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyExtraBold, fontSize: 12 }}>
                CREATING SHARE LINK...
              </Text>
            </View>
          ) : error ? (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: palette.redTint, borderColor: palette.red },
              ]}
            >
              <Text
                style={{
                  color: palette.redDark,
                  fontFamily: FONTS.bodyBold,
                  fontSize: 13,
                  textAlign: 'center',
                }}
              >
                {error}
              </Text>
              <TactileButton
                label="Try Again"
                onPress={() => {
                  playClick();
                  void generate(target);
                }}
                icon={<RotateCcw size={14} color={palette.eel} />}
              />
            </View>
          ) : shareData ? (
            <View style={{ gap: 14, alignItems: 'center' }}>
              <QrCodeView value={shareData.url} size={184} />
              <View style={[styles.codePill, { backgroundColor: palette.blueTint }]}>
                <Text
                  style={{
                    color: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                    letterSpacing: 0.6,
                  }}
                >
                  CODE: {shareData.code.toUpperCase()}
                </Text>
              </View>
              <TextInput
                editable={false}
                value={shareData.url}
                selectTextOnFocus
                style={[
                  styles.urlInput,
                  {
                    backgroundColor: palette.polar,
                    borderColor: palette.swan,
                    color: palette.eel,
                    fontFamily: FONTS.bodyMedium,
                  },
                ]}
              />
              <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
                <TactileButton
                  label={copied ? 'Copied' : 'Copy Link'}
                  variant={copied ? 'green' : 'blue'}
                  onPress={() => void handleCopy()}
                  icon={
                    copied ? (
                      <Check size={15} color="#FFFFFF" strokeWidth={3} />
                    ) : (
                      <Copy size={15} color="#FFFFFF" strokeWidth={2.5} />
                    )
                  }
                  style={{ flex: 1 }}
                />
                <TactileButton
                  label="Share"
                  variant="primary"
                  onPress={() => void handleNativeShare()}
                  icon={<Share2 size={15} color="#FFFFFF" strokeWidth={2.5} />}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : null}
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
    padding: 16,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    gap: 10,
  },
  errorBox: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 10,
  },
  codePill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  urlInput: {
    width: '100%',
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12,
  },
});
