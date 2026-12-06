import React, { useCallback, useEffect, useState } from 'react';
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
import { SectionHeader } from '@/components/SectionHeader';
import { TactileButton } from '@/components/TactileButton';
import { useAuth } from '@/context/AuthContext';
import { useSound } from '@/context/SoundContext';
import { useTheme, type Theme } from '@/context/ThemeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import {
  getAutoSaveMode,
  resetAccountData,
  setAutoSaveMode,
  type AutoSaveMode,
} from '@/lib/storage';
import { checkForAppUpdate } from '@/lib/updateChecker';
import { APP_VERSION } from '@/lib/version';
import { FONTS } from '@/theme/tokens';

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const AUTO_SAVE_OPTIONS: { value: AutoSaveMode; label: string; desc: string }[] = [
  { value: 'off', label: 'Off', desc: 'Manual Save only' },
  { value: 'on_new_quiz', label: 'New Quiz Added', desc: 'Default · On import' },
  { value: 'always', label: 'All Changes', desc: 'Edits, folders & scores' },
];

export default function SettingsScreen() {
  const { palette, resolvedTheme, theme, setTheme } = useTheme();
  const { muted, toggleMute, volume, setVolume } = useSound();
  const { user, username, isOnline, syncing, pendingCount } = useAuth();
  const [sliderWidth, setSliderWidth] = useState(0);

  const [autoSaveMode, setAutoSaveState] = useState<AutoSaveMode>('on_new_quiz');
  const [showAccount, setShowAccount] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    void getAutoSaveMode().then(setAutoSaveState);
  }, []);

  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<
    'idle' | 'up_to_date' | 'available' | 'error'
  >('idle');
  const [latestVersion, setLatestVersion] = useState<string | null>(null);
  const [updateUrl, setUpdateUrl] = useState<string | null>(null);

  const handleCheckUpdates = useCallback(
    async (silent = false) => {
      if (checkingUpdate) return;
      if (!silent) playClick();
      setCheckingUpdate(true);
      try {
        const res = await checkForAppUpdate();
        setLatestVersion(res.latestVersion ?? null);
        setUpdateUrl(res.updateUrl ?? null);
        setUpdateStatus(res.status);
        if (!silent && res.status === 'available') {
          playCorrect();
        }
      } finally {
        setCheckingUpdate(false);
      }
    },
    [checkingUpdate]
  );

  useEffect(() => {
    if (isOnline && updateStatus === 'idle') {
      void handleCheckUpdates(true);
    }
  }, [isOnline, updateStatus, handleCheckUpdates]);

  const neutralBtnBg = resolvedTheme === 'dark' ? palette.polar : palette.snow;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: resolvedTheme === 'dark' ? '#0D171C' : palette.polar }}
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

      {/* Cloud Auto-Save */}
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
            Cloud Auto-Save
          </Text>
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
            Choose when Penguino automatically saves changes to your signed-in account.
          </Text>
        </View>
        <View style={{ gap: 8 }}>
          {AUTO_SAVE_OPTIONS.map((opt) => {
            const active = autoSaveMode === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => {
                  playClick();
                  setAutoSaveState(opt.value);
                  void setAutoSaveMode(opt.value);
                }}
                style={[
                  {
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderWidth: 2,
                    borderRadius: 12,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    backgroundColor: active ? palette.blueTint : palette.polar,
                    borderColor: active ? palette.blue : palette.swan,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? palette.blueDark : palette.eel,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                    textTransform: 'uppercase',
                  }}
                >
                  {opt.label}
                </Text>
                <Text
                  style={{
                    color: active ? palette.blueDark : palette.wolf,
                    fontFamily: FONTS.bodyBold,
                    fontSize: 11,
                  }}
                >
                  {opt.desc}
                </Text>
              </Pressable>
            );
          })}
        </View>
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

      {/* SFX */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <SectionHeader
          icon={<Volume2 size={15} color={palette.greenDark} strokeWidth={2.5} />}
          iconBgColor={palette.greenTint}
          title="Sound Effects (SFX)"
          subtitle="Toggle synthesized chimes and adjust playback volume."
        />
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
            disabled={muted || volume === 0}
            onPress={() => playCorrect()}
            style={{ flex: 1, backgroundColor: neutralBtnBg }}
            textStyle={{ color: palette.brandPrimary }}
          />
        </View>

        <View
          style={[
            styles.volumeBox,
            { backgroundColor: palette.polar, borderColor: palette.swan },
          ]}
        >
          <View style={styles.volumeHeader}>
            <Text
              style={{
                color: palette.eel,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 12,
                textTransform: 'uppercase',
              }}
            >
              Sound Volume
            </Text>
            <View style={[styles.volumeBadge, { backgroundColor: palette.snow }]}>
              <Text
                style={{
                  color: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 12,
                }}
              >
                {muted ? '0% (Muted)' : `${volume}%`}
              </Text>
            </View>
          </View>

          <View
            onLayout={(e) => setSliderWidth(e.nativeEvent.layout.width)}
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderTerminationRequest={() => false}
            onResponderGrant={(e) => {
              if (sliderWidth <= 0) return;
              const pad = 12;
              const usable = Math.max(1, sliderWidth - pad * 2);
              const ratio = Math.max(0, Math.min(1, (e.nativeEvent.locationX - pad) / usable));
              const pct = Math.round(ratio * 100);
              if (muted && pct > 0) toggleMute();
              setVolume(pct);
            }}
            onResponderMove={(e) => {
              if (sliderWidth <= 0) return;
              const pad = 12;
              const usable = Math.max(1, sliderWidth - pad * 2);
              const ratio = Math.max(0, Math.min(1, (e.nativeEvent.locationX - pad) / usable));
              const pct = Math.round(ratio * 100);
              if (muted && pct > 0) toggleMute();
              setVolume(pct);
            }}
            onResponderRelease={() => {
              if (!muted) playClick();
            }}
            style={{
              height: 36,
              paddingHorizontal: 12,
              justifyContent: 'center',
            }}
          >
            <View
              pointerEvents="none"
              style={[styles.sliderTrack, { backgroundColor: palette.swan }]}
            >
              <View
                style={[
                  styles.sliderFill,
                  {
                    width: `${muted ? 0 : volume}%`,
                    backgroundColor: palette.green,
                  },
                ]}
              />
            </View>
            <View
              pointerEvents="none"
              style={[
                styles.sliderThumb,
                {
                  left:
                    sliderWidth > 24
                      ? 12 + ((muted ? 0 : volume) / 100) * (sliderWidth - 24) - 11
                      : 1,
                  backgroundColor: palette.snow,
                  borderColor: palette.greenDark,
                },
              ]}
            />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            {[0, 50, 100].map((preset) => {
              const currentVol = muted ? 0 : volume;
              const active = currentVol === preset;
              return (
                <Pressable
                  key={preset}
                  onPress={() => {
                    if (muted && preset > 0) toggleMute();
                    setVolume(preset);
                    if (preset > 0) playClick();
                  }}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 8,
                    borderWidth: 1.5,
                    borderColor: active ? palette.green : palette.swan,
                    backgroundColor: active ? palette.greenTint : palette.snow,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 11,
                      color: active ? palette.greenDark : palette.wolf,
                    }}
                  >
                    {preset}%
                  </Text>
                </Pressable>
              );
            })}
          </View>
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
              label="Download"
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
  container: { padding: 16, paddingBottom: 36, gap: 24 },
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
  volumeBox: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  volumeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  volumeBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  sliderTrack: {
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    borderRadius: 999,
  },
  sliderThumb: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 999,
    borderWidth: 3,
  },
});
