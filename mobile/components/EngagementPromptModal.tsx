import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  Bug,
  CheckCircle2,
  FileText,
  Heart,
  Lightbulb,
  Mail,
  MessageSquare,
  Send,
  X,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import {
  getEngagementPromptPrefs,
  getOrCreateVoterKey,
  setEngagementPromptPrefs,
} from '@/lib/storage';
import { fetchAppLikes, submitFeedback, toggleAppLike } from '@/lib/syncEngine';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

type PromptKind = 'love' | 'feedback' | 'feedback_form' | 'feedback_sent' | null;

interface EngagementPromptModalProps {
  quizzesCompleted: number;
}

export function EngagementPromptModal({ quizzesCompleted }: EngagementPromptModalProps) {
  const { palette } = useTheme();
  const { user, configured, isOnline } = useAuth();
  const [promptKind, setPromptKind] = useState<PromptKind>(null);
  const [busy, setBusy] = useState(false);

  const [category, setCategory] = useState<'general' | 'feature' | 'bug'>('general');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const hasCheckedRef = useRef(false);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user, email]);

  useEffect(() => {
    if (!user || !configured || !isOnline || hasCheckedRef.current) return;

    let active = true;
    void (async () => {
      const prefs = await getEngagementPromptPrefs();
      const lastCount = prefs.lastPromptQuizzesCount ?? 0;
      if (quizzesCompleted < 2 || quizzesCompleted - lastCount < 3) return;

      hasCheckedRef.current = true;
      try {
        const voterKey = await getOrCreateVoterKey(user.id);
        const res = await fetchAppLikes(voterKey);
        if (!active) return;

        if (!res.liked && !prefs.loveDismissedForever) {
          await setEngagementPromptPrefs({ lastPromptQuizzesCount: quizzesCompleted });
          if (active) setPromptKind('love');
        } else if (!prefs.feedbackSubmitted && !prefs.feedbackDismissedForever) {
          await setEngagementPromptPrefs({ lastPromptQuizzesCount: quizzesCompleted });
          if (active) setPromptKind('feedback');
        }
      } catch {
        // Ignore network errors for periodic prompt
      }
    })();

    return () => {
      active = false;
    };
  }, [user, configured, isOnline, quizzesCompleted]);

  if (!promptKind) return null;

  const close = () => {
    playClick();
    setPromptKind(null);
  };

  const handleLoveApp = async () => {
    if (!user || !isOnline || busy) return;
    setBusy(true);
    try {
      const voterKey = await getOrCreateVoterKey(user.id);
      await toggleAppLike(voterKey, false, user.id);
      playCorrect();
      setPromptKind(null);
    } catch {
      setPromptKind(null);
    } finally {
      setBusy(false);
    }
  };

  const handleDontAskAgain = async () => {
    playClick();
    if (promptKind === 'love') {
      await setEngagementPromptPrefs({ loveDismissedForever: true });
    } else {
      await setEngagementPromptPrefs({ feedbackDismissedForever: true });
    }
    setPromptKind(null);
  };

  const handleSendFeedback = async () => {
    if (!message.trim() || busy) return;
    if (!isOnline) {
      setError('Internet connection is required to send feedback.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await submitFeedback({
        category,
        message,
        email,
        userId: user?.id,
      });
      await setEngagementPromptPrefs({ feedbackSubmitted: true });
      playCorrect();
      setMessage('');
      setPromptKind('feedback_sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send feedback.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={Boolean(promptKind)} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close}>
        <Pressable
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <View
                style={[
                  styles.iconBadge,
                  {
                    backgroundColor:
                      promptKind === 'love' ? palette.redTint : palette.orangeTint,
                  },
                ]}
              >
                {promptKind === 'love' ? (
                  <Heart size={20} color="#FF4B4B" fill="#FF4B4B" strokeWidth={2.5} />
                ) : (
                  <MessageSquare size={20} color={palette.orangeDark} strokeWidth={2.5} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.title,
                    { color: palette.brandPrimary, fontFamily: FONTS.display },
                  ]}
                >
                  {promptKind === 'love'
                    ? 'Enjoying Penguino?'
                    : promptKind === 'feedback_form'
                    ? 'Send Feedback'
                    : promptKind === 'feedback_sent'
                    ? 'Thank You!'
                    : 'Help us improve Penguino!'}
                </Text>
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyBold,
                    fontSize: 12,
                  }}
                >
                  {promptKind === 'love'
                    ? 'Your support keeps us building'
                    : promptKind === 'feedback_sent'
                    ? 'We appreciate your input'
                    : 'Share ideas or report any issues'}
                </Text>
              </View>
            </View>
            <Pressable onPress={close} style={styles.closeBtn}>
              <X size={20} color={palette.wolf} />
            </Pressable>
          </View>

          {promptKind === 'love' ? (
            <View style={{ gap: 10 }}>
              <Text
                style={{
                  color: palette.eel,
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 14,
                  lineHeight: 20,
                }}
              >
                You&apos;ve been crushing your quizzes! If you&apos;re enjoying Penguino, tap below to show some love.
              </Text>
              <TactileButton
                label="Love App"
                variant="danger"
                loading={busy}
                onPress={() => void handleLoveApp()}
                icon={<Heart size={16} color="#FFFFFF" fill="#FFFFFF" />}
              />
              <View style={styles.twoCol}>
                <TactileButton
                  label="Maybe Later"
                  onPress={close}
                  style={{ flex: 1 }}
                />
                <TactileButton
                  label="Don't Ask Again"
                  onPress={() => void handleDontAskAgain()}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : promptKind === 'feedback' ? (
            <View style={{ gap: 10 }}>
              <Text
                style={{
                  color: palette.eel,
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 14,
                  lineHeight: 20,
                }}
              >
                Got a feature idea, suggestion, or bug to report? We&apos;d love to hear from you!
              </Text>
              <TactileButton
                label="Send Feedback"
                variant="accent"
                onPress={() => {
                  playClick();
                  setError(null);
                  setPromptKind('feedback_form');
                }}
                icon={<MessageSquare size={16} color="#FFFFFF" />}
              />
              <View style={styles.twoCol}>
                <TactileButton
                  label="Maybe Later"
                  onPress={close}
                  style={{ flex: 1 }}
                />
                <TactileButton
                  label="Don't Ask Again"
                  onPress={() => void handleDontAskAgain()}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : promptKind === 'feedback_sent' ? (
            <View style={{ gap: 14 }}>
              <View
                style={[
                  styles.banner,
                  {
                    backgroundColor: palette.greenTint,
                    borderColor: palette.green,
                    flexDirection: 'row',
                    gap: 8,
                    alignItems: 'center',
                  },
                ]}
              >
                <CheckCircle2 size={18} color={palette.greenDark} />
                <Text
                  style={{
                    color: palette.greenDark,
                    fontFamily: FONTS.bodyBold,
                    fontSize: 13,
                    flex: 1,
                  }}
                >
                  Thank you! Your feedback has been saved.
                </Text>
              </View>
              <TactileButton label="Done" variant="green" onPress={close} />
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              <View style={styles.catRow}>
                {(
                  [
                    { value: 'general', label: 'General', icon: MessageSquare },
                    { value: 'feature', label: 'Idea', icon: Lightbulb },
                    { value: 'bug', label: 'Bug', icon: Bug },
                  ] as const
                ).map((cat) => {
                  const Icon = cat.icon;
                  const active = category === cat.value;
                  return (
                    <Pressable
                      key={cat.value}
                      onPress={() => {
                        playClick();
                        setCategory(cat.value);
                      }}
                      style={[
                        styles.catPill,
                        {
                          backgroundColor: active ? palette.blueTint : palette.polar,
                          borderColor: active ? palette.blue : palette.swan,
                        },
                      ]}
                    >
                      <Icon size={14} color={active ? palette.blueDark : palette.wolf} />
                      <Text
                        style={{
                          color: active ? palette.blueDark : palette.wolf,
                          fontFamily: FONTS.bodyExtraBold,
                          fontSize: 11,
                          textTransform: 'uppercase',
                        }}
                      >
                        {cat.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View>
                <View style={styles.labelRow}>
                  <Mail size={13} color={palette.wolf} />
                  <Text
                    style={[
                      styles.metaLabel,
                      { color: palette.eel, fontFamily: FONTS.bodyExtraBold },
                    ]}
                  >
                    Email (Optional)
                  </Text>
                </View>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={palette.hare}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: palette.polar,
                      borderColor: palette.swan,
                      color: palette.eel,
                      fontFamily: FONTS.bodyMedium,
                    },
                  ]}
                />
              </View>

              <View>
                <View style={styles.labelRow}>
                  <FileText size={13} color={palette.wolf} />
                  <Text
                    style={[
                      styles.metaLabel,
                      { color: palette.eel, fontFamily: FONTS.bodyExtraBold },
                    ]}
                  >
                    Message
                  </Text>
                </View>
                <TextInput
                  value={message}
                  onChangeText={setMessage}
                  placeholder="Tell us what you think or what we should improve..."
                  placeholderTextColor={palette.hare}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: palette.polar,
                      borderColor: palette.swan,
                      color: palette.eel,
                      fontFamily: FONTS.bodyMedium,
                      minHeight: 96,
                    },
                  ]}
                />
              </View>

              {error && (
                <View
                  style={[
                    styles.banner,
                    { backgroundColor: palette.redTint, borderColor: palette.red },
                  ]}
                >
                  <Text style={{ color: palette.redDark, fontSize: 12, fontWeight: '700' }}>
                    {error}
                  </Text>
                </View>
              )}

              <TactileButton
                label="Send Feedback"
                variant="accent"
                loading={busy}
                disabled={!message.trim() || busy}
                onPress={() => void handleSendFeedback()}
                icon={<Send size={16} color="#FFFFFF" />}
              />
            </View>
          )}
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 19,
  },
  closeBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  banner: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
  },
  catRow: {
    flexDirection: 'row',
    gap: 8,
  },
  catPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 2,
    borderRadius: 10,
    paddingVertical: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  metaLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textInput: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
});
