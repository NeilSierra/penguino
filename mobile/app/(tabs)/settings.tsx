import React, { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Cloud,
  CloudOff,
  ExternalLink,
  Heart,
  Monitor,
  Moon,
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
import { APP_VERSION } from '@/lib/version';
import { FONTS } from '@/theme/tokens';

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const UI_SIZE_OPTIONS: { value: UiSize; label: string }[] = [
  { value: 'small', label: 'Compact' },
  { value: 'default', label: 'Default' },
  { value: 'large', label: 'Large' },
];

export default function SettingsScreen() {
  const { palette, theme, setTheme } = useTheme();
  const { muted, toggleMute } = useSound();
  const { uiSize, setUiSize } = useUiSize();
  const { user, username, isOnline, syncing, pendingCount } = useAuth();

  const [showAccount, setShowAccount] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.snow }}
      contentContainerStyle={styles.container}
    >
      <View>
        <Text
          style={{
            color: palette.orangeDark,
            fontFamily: FONTS.display,
            fontSize: 26,
          }}
        >
          Settings
        </Text>
        <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 13 }}>
          Personalize your theme, sound effects, and cloud sync.
        </Text>
      </View>

      {/* Account & Offline Sync */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={styles.rowLeft}>
            <View style={[styles.iconBox, { backgroundColor: palette.brandPrimaryTint }]}>
              {user ? (
                isOnline ? (
                  <Cloud size={20} color={palette.greenDark} />
                ) : (
                  <CloudOff size={20} color={palette.wolf} />
                )
              ) : (
                <User size={20} color={palette.brandPrimary} />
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
        </View>
        <TactileButton
          label={user ? 'Manage Account & Sync' : 'Sign In / Create Account'}
          variant="blue"
          onPress={() => {
            playClick();
            setShowAccount(true);
          }}
        />
      </View>

      {/* Theme */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <Text
          style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 18 }}
        >
          Theme
        </Text>
        <View style={styles.threeCol}>
          {THEME_OPTIONS.map((opt) => {
            const active = theme === opt.value;
            const Icon =
              opt.value === 'light' ? Sun : opt.value === 'dark' ? Moon : Monitor;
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
                    backgroundColor: active ? palette.blueTint : palette.polar,
                    borderColor: active ? palette.blue : palette.swan,
                  },
                ]}
              >
                <Icon size={16} color={active ? palette.blueDark : palette.wolf} />
                <Text
                  style={{
                    color: active ? palette.blueDark : palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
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
        <Text
          style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 18 }}
        >
          UI Size
        </Text>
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
                  styles.optBtn,
                  {
                    backgroundColor: active ? palette.blueTint : palette.polar,
                    borderColor: active ? palette.blue : palette.swan,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? palette.blueDark : palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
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
        <Text
          style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 18 }}
        >
          Sound Effects (SFX)
        </Text>
        <View style={styles.twoCol}>
          <TactileButton
            label={muted ? 'SFX Off' : 'SFX On'}
            variant={muted ? 'neutral' : 'green'}
            onPress={toggleMute}
            icon={
              muted ? (
                <VolumeX size={16} color={palette.wolf} />
              ) : (
                <Volume2 size={16} color="#FFFFFF" />
              )
            }
            style={{ flex: 1 }}
          />
          <TactileButton
            label="Test Sound"
            disabled={muted}
            onPress={() => playCorrect()}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      {/* Creator */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <View style={styles.rowLeft}>
          <Image
            source={require('../../assets/images/penguin-happy.png')}
            style={{ width: 46, height: 46 }}
            resizeMode="contain"
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: palette.brandPrimary,
                fontFamily: FONTS.display,
                fontSize: 17,
              }}
            >
              About the Creator
            </Text>
            <Text style={{ color: palette.eel, fontFamily: FONTS.bodyExtraBold, fontSize: 13 }}>
              Built by Neil Sierra · Penguino {APP_VERSION}
            </Text>
          </View>
        </View>
        <TactileButton
          label="View on GitHub"
          variant="primary"
          onPress={() => {
            playClick();
            void Linking.openURL('https://github.com/NeilSierra/penguino');
          }}
          rightIcon={<ExternalLink size={14} color="#FFFFFF" />}
        />
      </View>

      {/* Reset Account Data */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.redTint },
        ]}
      >
        <Text style={{ color: palette.redDark, fontFamily: FONTS.display, fontSize: 18 }}>
          Reset Account Data
        </Text>
        <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
          {resetDone
            ? 'All local decks, folders, and streaks have been cleared.'
            : 'Clear all saved quizzes, folders, streaks, and history.'}
        </Text>
        <TactileButton
          label="Reset Data"
          variant="danger"
          onPress={() => {
            playClick();
            setConfirmReset(true);
          }}
          icon={<RotateCcw size={15} color="#FFFFFF" />}
        />
      </View>

      <AccountModal visible={showAccount} onClose={() => setShowAccount(false)} />

      <ConfirmDeleteModal
        visible={confirmReset}
        heading="Reset all account data?"
        description="This deletes all saved quizzes, folders, and streaks on this device (and from your synced account once online)."
        confirmLabel="Reset"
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
  container: { padding: 16, paddingBottom: 36, gap: 14 },
  card: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threeCol: { flexDirection: 'row', gap: 8 },
  twoCol: { flexDirection: 'row', gap: 10 },
  optBtn: {
    flex: 1,
    minHeight: 46,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
  },
});
