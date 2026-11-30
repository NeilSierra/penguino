import React, { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Cloud,
  CloudOff,
  Download,
  ExternalLink,
  Heart,
  Monitor,
  Moon,
  RefreshCw,
  RotateCcw,
  Sun,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react-native';
import { AccountModal } from '@/components/AccountModal';
import { ConfirmDeleteModal } from '@/components/ConfirmDeleteModal';
import { TactileButton } from '@/components/TactileButton';
import { useAuth } from '@/context/AuthContext';
import { useSound } from '@/context/SoundContext';
import { useTheme, type Theme } from '@/context/ThemeContext';
import { useUiSize, type UiSize } from '@/context/UiSizeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { resetAccountData } from '@/lib/storage';
import { APP_VERSION, RAW_VERSION } from '@/lib/version';
import { FONTS } from '@/theme/tokens';

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const UI_SIZE_OPTIONS: { value: UiSize; label: string; desc: string }[] = [
  { value: 'small', label: 'Compact', desc: '14px base' },
  { value: 'default', label: 'Default', desc: '16px base' },
  { value: 'large', label: 'Large', desc: '18px base' },
];

function isNewerVersion(remote: string, current: string): boolean {
  const r = remote.replace(/^v/, '').split('.').map(Number);
  const c = current.replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < Math.max(r.length, c.length); i++) {
    const rv = r[i] ?? 0;
    const cv = c[i] ?? 0;
    if (rv > cv) return true;
    if (rv < cv) return false;
  }
  return false;
}

export default function SettingsScreen() {
  const { palette, resolvedTheme, theme, setTheme } = useTheme();
  const { muted, toggleMute } = useSound();
  const { uiSize, setUiSize } = useUiSize();
  const { user, username, isOnline, syncing, pendingCount } = useAuth();

  const [showAccount, setShowAccount] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<
    'idle' | 'up_to_date' | 'available' | 'error'
  >('idle');
  const [latestVersion, setLatestVersion] = useState<string | null>(null);
  const [updateUrl, setUpdateUrl] = useState<string | null>(null);

  const handleCheckUpdates = async () => {
    if (checkingUpdate) return;
    playClick();
    setCheckingUpdate(true);
    try {
      const res = await fetch(
        `https://raw.githubusercontent.com/NeilSierra/penguino/main/mobile/package.json?t=${Date.now()}`
      );
      if (!res.ok) throw new Error('Failed to fetch version');
      const data = (await res.json()) as { version?: string };
      const remoteVer = data.version;
      if (!remoteVer) throw new Error('Invalid version');

      setLatestVersion(remoteVer);
      if (isNewerVersion(remoteVer, RAW_VERSION)) {
        let apkUrl = 'https://github.com/NeilSierra/penguino/releases';
        try {
          const routeRes = await fetch(
            `https://raw.githubusercontent.com/NeilSierra/penguino/main/src/app/api/download-app/route.ts?t=${Date.now()}`
          );
          if (routeRes.ok) {
            const routeText = await routeRes.text();
            const match = routeText.match(/https:\/\/expo\.dev\/artifacts\/eas\/[^\s'"]+\.apk/);
            if (match?.[0]) apkUrl = match[0];
          }
        } catch {
          // fallback to GitHub releases
        }
        setUpdateUrl(apkUrl);
        setUpdateStatus('available');
        playCorrect();
      } else {
        setUpdateUrl(null);
        setUpdateStatus('up_to_date');
      }
    } catch {
      setUpdateStatus('error');
    } finally {
      setCheckingUpdate(false);
    }
  };

  const neutralBtnBg = resolvedTheme === 'dark' ? palette.polar : palette.snow;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.snow }}
      contentContainerStyle={styles.container}
    >
      <View>
        <Text
          style={{
            color: resolvedTheme === 'dark' ? '#FF9428' : '#E07B00',
            fontFamily: FONTS.display,
            fontSize: 26,
          }}
        >
          Settings
        </Text>
        <Text
          style={{
            color: palette.wolf,
            fontFamily: FONTS.bodyBold,
            fontSize: 13,
            marginTop: 2,
          }}
        >
          Personalize your theme, interface size, sound effects, and view creator info.
        </Text>
      </View>

      {/* Account & Cloud Sync */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View style={styles.rowLeft}>
          <View style={[styles.iconBox, { backgroundColor: palette.brandPrimaryTint }]}>
            {user ? (
              isOnline ? (
                <Cloud size={20} color={palette.greenDark} strokeWidth={2.5} />
              ) : (
                <CloudOff size={20} color={palette.wolf} strokeWidth={2.5} />
              )
            ) : (
              <User size={20} color={palette.brandPrimary} strokeWidth={2.5} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: palette.brandPrimary,
                fontFamily: FONTS.display,
                fontSize: 18,
              }}
            >
              Account
            </Text>
            <Text
              style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}
              numberOfLines={2}
            >
              {user
                ? `${username ?? 'Account'} (${user.email}) · ${
                    !isOnline
                      ? `Offline (${pendingCount} queued)`
                      : syncing
                      ? 'Syncing...'
                      : 'Cloud sync active'
                  }`
                : 'Sign in to sync your decks, folders, and streaks'}
            </Text>
          </View>
        </View>
        <TactileButton
          label={user ? 'Manage' : 'Sign In'}
          onPress={() => {
            playClick();
            setShowAccount(true);
          }}
          icon={<User size={15} color={palette.brandPrimary} strokeWidth={2.5} />}
          style={{ backgroundColor: neutralBtnBg }}
        />
      </View>

      {/* Theme */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View>
          <Text
            style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 18 }}
          >
            Theme
          </Text>
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
            Switch between bright daylight mode and comfortable dark mode.
          </Text>
        </View>
        <View style={styles.threeCol}>
          {THEME_OPTIONS.map((opt) => {
            const active = theme === opt.value;
            const Icon =
              opt.value === 'light' ? Sun : opt.value === 'dark' ? Moon : Monitor;
            const iconColor =
              opt.value === 'light' ? '#FFC800' : palette.brandPrimary;
            return (
              <Pressable
                key={opt.value}
                onPress={() => {
                  playClick();
                  setTheme(opt.value);
                }}
                style={[
                  styles.optBtn,
                  {
                    backgroundColor: active ? palette.blueTint : neutralBtnBg,
                    borderColor: active ? palette.blue : palette.swan,
                  },
                ]}
              >
                <Icon size={16} color={iconColor} strokeWidth={2.5} />
                <Text
                  style={{
                    color: active
                      ? resolvedTheme === 'dark'
                        ? '#84D8FF'
                        : '#1899D6'
                      : palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                    textTransform: 'uppercase',
                  }}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* UI Size */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View style={styles.rowLeft}>
          <Monitor size={20} color={palette.brandPrimary} strokeWidth={2.5} />
          <View style={{ flex: 1 }}>
            <Text
              style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 18 }}
            >
              UI Size
            </Text>
            <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
              Adjust overall text and spacing scale across the app.
            </Text>
          </View>
        </View>
        <View style={styles.threeCol}>
          {UI_SIZE_OPTIONS.map((opt) => {
            const active = uiSize === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => {
                  playClick();
                  setUiSize(opt.value);
                }}
                style={[
                  styles.sizeOptBtn,
                  {
                    backgroundColor: active ? palette.blueTint : neutralBtnBg,
                    borderColor: active ? palette.blue : palette.swan,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active
                      ? resolvedTheme === 'dark'
                        ? '#84D8FF'
                        : '#1899D6'
                      : palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                    textTransform: 'uppercase',
                  }}
                >
                  {opt.label}
                </Text>
                <Text
                  style={{
                    color: active
                      ? resolvedTheme === 'dark'
                        ? '#84D8FF'
                        : '#1899D6'
                      : palette.wolf,
                    fontFamily: FONTS.bodyBold,
                    fontSize: 11,
                    opacity: 0.8,
                  }}
                >
                  {opt.desc}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* SFX */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View>
          <Text
            style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 18 }}
          >
            Sound Effects (SFX)
          </Text>
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
            Toggle synthesized chimes for clicks, correct answers, and streaks.
          </Text>
        </View>
        <View style={styles.twoCol}>
          <TactileButton
            label={muted ? 'SFX Off' : 'SFX On'}
            variant={muted ? 'neutral' : 'green'}
            onPress={toggleMute}
            icon={
              muted ? (
                <VolumeX size={16} color={palette.wolf} strokeWidth={2.5} />
              ) : (
                <Volume2 size={16} color="#FFFFFF" strokeWidth={2.5} />
              )
            }
            style={{ flex: 1 }}
          />
          <TactileButton
            label="Test Sound"
            disabled={muted}
            onPress={() => playCorrect()}
            style={{ flex: 1, backgroundColor: neutralBtnBg }}
            textStyle={{ color: palette.brandPrimary }}
          />
        </View>
      </View>

      {/* About the Creator */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View style={styles.rowLeft}>
          <Image
            source={require('../../assets/images/penguin-happy.png')}
            style={{ width: 54, height: 54 }}
            resizeMode="contain"
          />
          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{
                color: palette.brandPrimary,
                fontFamily: FONTS.display,
                fontSize: 18,
              }}
            >
              About the Creator
            </Text>
            <View style={styles.builtWithRow}>
              <Text style={{ color: palette.eel, fontFamily: FONTS.bodyBold, fontSize: 13 }}>
                Built with{' '}
              </Text>
              <Heart size={13} color="#FF4B4B" fill="#FF4B4B" />
              <Text style={{ color: palette.eel, fontFamily: FONTS.bodyBold, fontSize: 13 }}>
                {' '}
                by{' '}
              </Text>
              <Text
                style={{
                  color: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 13,
                }}
              >
                Neil Sierra
              </Text>
            </View>
            <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
              Penguino {APP_VERSION} · Local-first gamified study companion
            </Text>
          </View>
        </View>
        <TactileButton
          label="GitHub"
          variant="primary"
          onPress={() => {
            playClick();
            void Linking.openURL('https://github.com/NeilSierra/penguino');
          }}
          rightIcon={<ExternalLink size={14} color="#FFFFFF" strokeWidth={2.5} />}
        />
      </View>

      {/* App Updates */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View style={styles.rowLeft}>
          <View style={[styles.iconBox, { backgroundColor: palette.blueTint }]}>
            <Download
              size={20}
              color={resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6'}
              strokeWidth={2.5}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: palette.brandPrimary,
                fontFamily: FONTS.display,
                fontSize: 18,
              }}
            >
              App Updates
            </Text>
            <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
              {checkingUpdate
                ? 'Checking for updates...'
                : updateStatus === 'available' && latestVersion
                ? `v${latestVersion} is available! (Current: ${APP_VERSION})`
                : updateStatus === 'up_to_date'
                ? `You're on the latest version (${APP_VERSION})`
                : updateStatus === 'error'
                ? 'Could not check for updates. Check your connection.'
                : `Current version: ${APP_VERSION}`}
            </Text>
          </View>
        </View>
        {updateStatus === 'available' && updateUrl ? (
          <View style={styles.twoCol}>
            <TactileButton
              label="Re-check"
              loading={checkingUpdate}
              onPress={() => void handleCheckUpdates()}
              icon={<RefreshCw size={15} color={palette.brandPrimary} strokeWidth={2.5} />}
              style={{ flex: 1, backgroundColor: neutralBtnBg }}
              textStyle={{ color: palette.brandPrimary }}
            />
            <TactileButton
              label={`Download v${latestVersion}`}
              variant="accent"
              onPress={() => {
                playClick();
                void Linking.openURL(updateUrl);
              }}
              icon={<Download size={15} color="#FFFFFF" strokeWidth={2.5} />}
              style={{ flex: 1 }}
            />
          </View>
        ) : (
          <TactileButton
            label="Check for Updates"
            loading={checkingUpdate}
            onPress={() => void handleCheckUpdates()}
            icon={<RefreshCw size={15} color={palette.brandPrimary} strokeWidth={2.5} />}
            style={{ backgroundColor: neutralBtnBg }}
            textStyle={{ color: palette.brandPrimary }}
          />
        )}
      </View>

      {/* Reset Account Data */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: palette.snow,
            borderColor: resolvedTheme === 'dark' ? '#5C2426' : '#FFDFE0',
          },
        ]}
      >
        <View style={styles.rowLeft}>
          <View style={[styles.iconBox, { backgroundColor: palette.redTint }]}>
            <RotateCcw size={20} color={palette.redDark} strokeWidth={2.5} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.redDark, fontFamily: FONTS.display, fontSize: 18 }}>
              Reset Account Data
            </Text>
            <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
              {resetDone
                ? 'All local decks, folders, streaks, and activity have been cleared.'
                : 'Clear all saved quizzes, folders, streaks, and activity history.'}
            </Text>
          </View>
        </View>
        <TactileButton
          label="Reset Data"
          variant="danger"
          onPress={() => {
            playClick();
            setConfirmReset(true);
          }}
          icon={<RotateCcw size={15} color="#FFFFFF" strokeWidth={2.5} />}
        />
      </View>

      <AccountModal visible={showAccount} onClose={() => setShowAccount(false)} />

      <ConfirmDeleteModal
        visible={confirmReset}
        heading="Reset all account data?"
        description="This will permanently delete all saved quizzes, folders, streaks, and activity history from this device and your synced account."
        confirmLabel="Delete"
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          await resetAccountData();
          setConfirmReset(false);
          setResetDone(true);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 36, gap: 16 },
  card: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 18,
    gap: 14,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threeCol: { flexDirection: 'row', gap: 8 },
  twoCol: { flexDirection: 'row', gap: 10 },
  optBtn: {
    flex: 1,
    minHeight: 44,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  sizeOptBtn: {
    flex: 1,
    minHeight: 54,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  builtWithRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
});
