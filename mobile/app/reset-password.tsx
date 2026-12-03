import React, { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, CheckCircle2, Eye, EyeOff, KeyRound, Lock } from 'lucide-react-native';
import { TactileButton } from '@/components/TactileButton';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { getSupabaseClient } from '@/lib/supabase';
import { FONTS } from '@/theme/tokens';

function extractParamsFromUrl(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const [, queryAndHash] = url.split('?');
  const hashIndex = url.indexOf('#');
  const queryPart = queryAndHash ? queryAndHash.split('#')[0] : '';
  const hashPart = hashIndex >= 0 ? url.slice(hashIndex + 1) : '';

  for (const part of [queryPart, hashPart]) {
    if (!part) continue;
    for (const pair of part.split('&')) {
      const [rawKey, rawVal] = pair.split('=');
      if (rawKey && rawVal !== undefined) {
        params[decodeURIComponent(rawKey)] = decodeURIComponent(rawVal);
      }
    }
  }
  return params;
}

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { user, loading, configured, isOnline, updatePassword } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [exchangingToken, setExchangingToken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;

    const handleUrl = async (url: string | null | undefined) => {
      if (!url) return;
      const params = extractParamsFromUrl(url);
      if (params.access_token && params.refresh_token) {
        setExchangingToken(true);
        try {
          await client.auth.setSession({
            access_token: params.access_token,
            refresh_token: params.refresh_token,
          });
        } catch {
          // Handled by !user fallback if session fails
        } finally {
          setExchangingToken(false);
        }
      } else if (params.code) {
        setExchangingToken(true);
        try {
          await client.auth.exchangeCodeForSession(params.code);
        } catch {
          // Handled by !user fallback if exchange fails
        } finally {
          setExchangingToken(false);
        }
      }
    };

    void Linking.getInitialURL().then(handleUrl);
    const sub = Linking.addEventListener('url', ({ url }) => {
      void handleUrl(url);
    });
    return () => {
      sub.remove();
    };
  }, []);

  const handleSubmit = async () => {
    if (busy) return;
    setError(null);

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await updatePassword(newPassword);
      if (res.error) {
        setError(res.error);
      } else {
        playCorrect();
        setSuccess(true);
        setTimeout(() => {
          router.replace('/(tabs)');
        }, 1500);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.polar }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View style={styles.header}>
          <View style={[styles.iconBadge, { backgroundColor: palette.blueTint }]}>
            <KeyRound size={20} color={palette.blueDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.title,
                { color: palette.brandPrimary, fontFamily: FONTS.display },
              ]}
            >
              Reset Password
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: palette.wolf, fontFamily: FONTS.bodyMedium },
              ]}
            >
              Choose a new password for your Penguino account
            </Text>
          </View>
        </View>

        {!configured ? (
          <View style={{ gap: 14 }}>
            <View
              style={[
                styles.banner,
                { backgroundColor: palette.yellowTint, borderColor: palette.yellow },
              ]}
            >
              <Text style={{ color: palette.yellowDark, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
                Supabase is not configured in this environment.
              </Text>
            </View>
            <TactileButton
              label="Back to Home"
              onPress={() => {
                playClick();
                router.replace('/(tabs)');
              }}
              icon={<ArrowLeft size={16} color={palette.eel} />}
            />
          </View>
        ) : loading || exchangingToken ? (
          <Text
            style={{
              color: palette.wolf,
              fontFamily: FONTS.bodyBold,
              fontSize: 13,
              textAlign: 'center',
              paddingVertical: 20,
            }}
          >
            Verifying reset link...
          </Text>
        ) : !user && !success ? (
          <View style={{ gap: 14 }}>
            <View
              style={[
                styles.banner,
                { backgroundColor: palette.yellowTint, borderColor: palette.yellow },
              ]}
            >
              <Text style={{ color: palette.yellowDark, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
                This password reset link is invalid or has expired. Please request a new reset link from the Account modal.
              </Text>
            </View>
            <TactileButton
              label="Back to Home"
              variant="blue"
              onPress={() => {
                playClick();
                router.replace('/(tabs)');
              }}
              icon={<ArrowLeft size={16} color={palette.blueDark} />}
            />
          </View>
        ) : success ? (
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
                Password updated! Redirecting you to Penguino...
              </Text>
            </View>
            <TactileButton
              label="Go to Home"
              variant="green"
              onPress={() => {
                playClick();
                router.replace('/(tabs)');
              }}
            />
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <View>
              <Text
                style={[
                  styles.metaLabel,
                  { color: palette.eel, fontFamily: FONTS.bodyExtraBold },
                ]}
              >
                New Password
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: palette.polar, borderColor: palette.swan },
                ]}
              >
                <Lock size={16} color={palette.wolf} />
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="At least 8 characters"
                  placeholderTextColor={palette.hare}
                  secureTextEntry={!showPassword}
                  style={[
                    styles.input,
                    { color: palette.eel, fontFamily: FONTS.bodyMedium },
                  ]}
                />
                <Pressable onPress={() => setShowPassword((p) => !p)}>
                  {showPassword ? (
                    <EyeOff size={18} color={palette.wolf} />
                  ) : (
                    <Eye size={18} color={palette.wolf} />
                  )}
                </Pressable>
              </View>
            </View>

            <View>
              <Text
                style={[
                  styles.metaLabel,
                  { color: palette.eel, fontFamily: FONTS.bodyExtraBold },
                ]}
              >
                Confirm New Password
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: palette.polar, borderColor: palette.swan },
                ]}
              >
                <Lock size={16} color={palette.wolf} />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Re-enter new password"
                  placeholderTextColor={palette.hare}
                  secureTextEntry={!showPassword}
                  style={[
                    styles.input,
                    { color: palette.eel, fontFamily: FONTS.bodyMedium },
                  ]}
                />
              </View>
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
              label="Update Password"
              variant="accent"
              loading={busy}
              disabled={!isOnline || busy}
              onPress={() => void handleSubmit()}
              icon={<Check size={16} color="#FFFFFF" />}
            />

            <Pressable
              onPress={() => {
                playClick();
                router.replace('/(tabs)');
              }}
              style={{ alignItems: 'center', paddingVertical: 4 }}
            >
              <Text
                style={{
                  color: palette.wolf,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 12,
                  textTransform: 'uppercase',
                }}
              >
                Back to Home
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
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
    gap: 10,
    marginBottom: 16,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 19,
  },
  subtitle: {
    fontSize: 12,
  },
  banner: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
  },
  metaLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
  },
});
