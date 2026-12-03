import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Bug, CheckCircle2, FileText, Heart, Lightbulb, Mail, MessageSquare, Send, X } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { getOrCreateVoterKey, setEngagementPromptPrefs } from '@/lib/storage';
import { fetchAppLikes, submitFeedback, toggleAppLike } from '@/lib/syncEngine';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

export function LoveAndFeedbackSection() {
  const { palette } = useTheme();
  const { user, configured, isOnline } = useAuth();

  const [likesCount, setLikesCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);

  const [showFeedback, setShowFeedback] = useState(false);
  const [category, setCategory] = useState<'general' | 'feature' | 'bug'>('general');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email && !email) setEmail(user.email);
  }, [user, email]);

  useEffect(() => {
    if (!configured || !isOnline) return;
    getOrCreateVoterKey(user?.id)
      .then((key) => fetchAppLikes(key))
      .then((res) => {
        setLikesCount(res.count);
        setLiked(Boolean(user && res.liked));
      })
      .catch(() => {});
  }, [configured, isOnline, user]);

  const handleToggleLike = async () => {
    if (!user || !isOnline || likeBusy) return;
    const nextLiked = !liked;
    const prevCount = likesCount;
    setLiked(nextLiked);
    setLikesCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)));
    if (nextLiked) playCorrect();
    else playClick();

    if (!configured) return;
    setLikeBusy(true);
    try {
      const key = await getOrCreateVoterKey(user.id);
      const res = await toggleAppLike(key, liked, user.id);
      setLikesCount(res.count);
      setLiked(res.liked);
    } catch {
      setLiked(liked);
      setLikesCount(prevCount);
    } finally {
      setLikeBusy(false);
    }
  };

  const handleSendFeedback = async () => {
    if (!message.trim() || sending) return;
    if (!isOnline) {
      setError('Internet connection is required to send feedback.');
      return;
    }
    setError(null);
    setSending(true);
    try {
      await submitFeedback({
        category,
        message,
        email,
        userId: user?.id,
      });
      await setEngagementPromptPrefs({ feedbackSubmitted: true });
      playCorrect();
      setSent(true);
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send feedback.');
    } finally {
      setSending(false);
    }
  };

  const canLike = Boolean(user && isOnline && !likeBusy);

  return (
    <View style={styles.stack}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.cardTitle,
              { color: palette.brandPrimary, fontFamily: FONTS.display },
            ]}
          >
            Show Some Love
          </Text>
          <Text
            style={[
              styles.cardSub,
              { color: palette.wolf, fontFamily: FONTS.bodyMedium },
            ]}
          >
            {!user
              ? 'Sign in to show some love'
              : !isOnline
              ? 'Connect to internet to like'
              : liked
              ? 'Thanks for the love!'
              : 'Tap if you enjoy Penguino'}
          </Text>
        </View>

        <TactileButton
          disabled={!canLike}
          onPress={() => void handleToggleLike()}
          style={
            liked
              ? { backgroundColor: palette.redTint, borderColor: palette.red }
              : undefined
          }
        >
          <View style={styles.loveBtnInner}>
            <Heart
              size={16}
              color="#FF4B4B"
              fill={liked ? '#FF4B4B' : 'transparent'}
              strokeWidth={2.5}
            />
            <Text
              style={{
                color: liked ? palette.redDark : palette.eel,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 12,
                textTransform: 'uppercase',
              }}
            >
              {liked ? 'Loved' : 'Love'}
            </Text>
            <View style={[styles.countPill, { backgroundColor: palette.redTint }]}>
              <Text
                style={{
                  color: palette.redDark,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 11,
                }}
              >
                {likesCount}
              </Text>
            </View>
          </View>
        </TactileButton>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.cardTitle,
              { color: palette.brandPrimary, fontFamily: FONTS.display },
            ]}
          >
            Feedback
          </Text>
          <Text
            style={[
              styles.cardSub,
              { color: palette.wolf, fontFamily: FONTS.bodyMedium },
            ]}
          >
            Share ideas or report issues
          </Text>
        </View>

        <TactileButton
          label="Feedback"
          onPress={() => {
            playClick();
            setSent(false);
            setError(null);
            setShowFeedback(true);
          }}
          icon={<MessageSquare size={16} color={palette.orangeDark} strokeWidth={2.5} />}
        />
      </View>

      <Modal
        visible={showFeedback}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFeedback(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setShowFeedback(false)}>
          <Pressable
            style={[
              styles.modalCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    backgroundColor: palette.orangeTint,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MessageSquare size={20} color={palette.orangeDark} strokeWidth={2.5} />
                </View>
                <View>
                  <Text
                    style={[
                      styles.modalTitle,
                      { color: palette.brandPrimary, fontFamily: FONTS.display },
                    ]}
                  >
                    Send Feedback
                  </Text>
                  <Text
                    style={{
                      color: palette.wolf,
                      fontFamily: FONTS.bodyBold,
                      fontSize: 12,
                    }}
                  >
                    Help make Penguino better
                  </Text>
                </View>
              </View>
              <Pressable onPress={() => setShowFeedback(false)}>
                <X size={20} color={palette.wolf} />
              </Pressable>
            </View>

            {sent ? (
              <View style={{ gap: 14 }}>
                <View
                  style={[
                    styles.sentBanner,
                    { backgroundColor: palette.greenTint, borderColor: palette.green },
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
                <TactileButton
                  label="Done"
                  variant="green"
                  onPress={() => setShowFeedback(false)}
                />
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
                          styles.catBtn,
                          {
                            backgroundColor: active ? palette.blueTint : palette.polar,
                            borderColor: active ? palette.blue : palette.swan,
                          },
                        ]}
                      >
                        <Icon
                          size={14}
                          color={active ? palette.blueDark : palette.wolf}
                          strokeWidth={2.4}
                        />
                        <Text
                          style={{
                            color: active ? palette.blueDark : palette.wolf,
                            fontFamily: FONTS.bodyExtraBold,
                            fontSize: 12,
                            textTransform: 'uppercase',
                          }}
                        >
                          {cat.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Mail size={13} color={palette.wolf} strokeWidth={2.4} />
                    <Text
                      style={{
                        color: palette.eel,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 11,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                      }}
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
                      styles.input,
                      {
                        backgroundColor: palette.polar,
                        borderColor: palette.swan,
                        color: palette.eel,
                        fontFamily: FONTS.bodyMedium,
                      },
                    ]}
                  />
                </View>

                <View style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <FileText size={13} color={palette.wolf} strokeWidth={2.4} />
                    <Text
                      style={{
                        color: palette.eel,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 11,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                      }}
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
                      styles.textarea,
                      {
                        backgroundColor: palette.polar,
                        borderColor: palette.swan,
                        color: palette.eel,
                        fontFamily: FONTS.bodyMedium,
                      },
                    ]}
                  />
                </View>

                {error && (
                  <View
                    style={{
                      borderWidth: 2,
                      borderColor: palette.red,
                      backgroundColor: palette.redTint,
                      borderRadius: 12,
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                    }}
                  >
                    <Text style={{ color: palette.redDark, fontSize: 12, fontFamily: FONTS.bodyBold }}>
                      {error}
                    </Text>
                  </View>
                )}

                <TactileButton
                  label="Send Feedback"
                  variant="accent"
                  loading={sending}
                  disabled={!message.trim() || sending}
                  icon={<Send size={16} color="#FFFFFF" strokeWidth={2.5} />}
                  onPress={() => void handleSendFeedback()}
                />
              </View>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 16,
  },
  cardTitle: { fontSize: 16 },
  cardSub: { fontSize: 12, marginTop: 2 },
  loveBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  countPill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 44, 96, 0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    borderRadius: 20,
    borderWidth: 2,
    borderBottomWidth: 6,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: { fontSize: 20 },
  sentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
  },
  catRow: { flexDirection: 'row', gap: 8 },
  catBtn: {
    flex: 1,
    minHeight: 38,
    borderWidth: 2,
    borderRadius: 10,
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  textarea: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    minHeight: 100,
    fontSize: 14,
  },
});
