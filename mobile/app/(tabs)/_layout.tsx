import React, { useEffect, useState } from 'react';
import { Image, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BookOpen,
  Download,
  HelpCircle,
  Home,
  Moon,
  PlusCircle,
  Settings,
  Sun,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react-native';
import { AccountModal } from '@/components/AccountModal';
import { PatchNotesModal } from '@/components/PatchNotesModal';
import { useAuth } from '@/context/AuthContext';
import { useSound } from '@/context/SoundContext';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import { checkForAppUpdate } from '@/lib/updateChecker';
import { APP_VERSION } from '@/lib/version';
import { FONTS } from '@/theme/tokens';

function MobileHeader({
  onOpenAccount,
  onOpenPatchNotes,
}: {
  onOpenAccount: () => void;
  onOpenPatchNotes: () => void;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { palette, resolvedTheme, toggleTheme } = useTheme();
  const { muted, toggleMute } = useSound();
  const { user, username } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const actionBg = resolvedTheme === 'dark' ? palette.polar : palette.snow;

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        styles.headerSafe,
        { backgroundColor: palette.snow, borderBottomColor: palette.swan },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.brandRow}>
          <Image
            source={require('../../assets/images/penguino-logo.png')}
            style={styles.logo}
          />
          <Text
            style={{
              color: resolvedTheme === 'dark' ? '#FF9428' : '#E07B00',
              fontFamily: FONTS.display,
              fontSize: 22,
            }}
          >
            penguino
          </Text>
          <Pressable
            onPress={() => {
              playClick();
              onOpenPatchNotes();
            }}
            style={[
              styles.versionPill,
              {
                backgroundColor: palette.polar,
                borderColor: palette.swan,
              },
            ]}
          >
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 10,
                textTransform: 'uppercase',
              }}
            >
              {APP_VERSION}
            </Text>
          </Pressable>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => {
              playClick();
              setMenuOpen((prev) => !prev);
            }}
            accessibilityLabel="Quick settings"
            style={[
              styles.headerBtn,
              {
                backgroundColor: menuOpen ? palette.blueTint : actionBg,
                borderColor: menuOpen ? palette.blue : palette.swan,
              },
            ]}
          >
            <Settings
              size={18}
              color={
                menuOpen
                  ? resolvedTheme === 'dark'
                    ? '#84D8FF'
                    : '#1899D6'
                  : palette.brandPrimary
              }
              strokeWidth={2.5}
            />
            {user && (
              <View style={[styles.onlineDot, { backgroundColor: '#58CC02' }]} />
            )}
          </Pressable>
        </View>
      </View>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable
          style={[styles.menuBackdrop, { paddingTop: insets.top + 58 }]}
          onPress={() => setMenuOpen(false)}
        >
          <Pressable
            style={[
              styles.menuCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <Pressable
              onPress={() => {
                playClick();
                setMenuOpen(false);
                onOpenAccount();
              }}
              style={styles.menuRow}
            >
              <View style={styles.menuLeft}>
                <User size={16} color={palette.brandPrimary} strokeWidth={2.5} />
                <Text
                  numberOfLines={1}
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                    textTransform: 'uppercase',
                    flexShrink: 1,
                  }}
                >
                  {username ?? user?.email ?? 'Account'}
                </Text>
              </View>
              {user && (
                <View style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: '#58CC02' }} />
              )}
            </Pressable>

            <Pressable
              onPress={() => {
                playClick();
                toggleTheme();
              }}
              style={styles.menuRow}
            >
              <View style={styles.menuLeft}>
                {resolvedTheme === 'dark' ? (
                  <Moon size={16} color="#84D8FF" strokeWidth={2.5} />
                ) : (
                  <Sun size={16} color={palette.yellowDark} strokeWidth={2.5} />
                )}
                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                    textTransform: 'uppercase',
                  }}
                >
                  Theme
                </Text>
              </View>
              <View style={[styles.menuPill, { backgroundColor: palette.polar }]}>
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 10,
                    textTransform: 'uppercase',
                  }}
                >
                  {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
                </Text>
              </View>
            </Pressable>

            <Pressable onPress={toggleMute} style={styles.menuRow}>
              <View style={styles.menuLeft}>
                {muted ? (
                  <VolumeX size={16} color={palette.hare} strokeWidth={2.5} />
                ) : (
                  <Volume2 size={16} color={palette.greenDark} strokeWidth={2.5} />
                )}
                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                    textTransform: 'uppercase',
                  }}
                >
                  Sound
                </Text>
              </View>
              <View style={[styles.menuPill, { backgroundColor: palette.polar }]}>
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 10,
                    textTransform: 'uppercase',
                  }}
                >
                  {muted ? 'Muted' : 'On'}
                </Text>
              </View>
            </Pressable>

            <View style={[styles.menuDivider, { backgroundColor: palette.swan }]} />

            <Pressable
              onPress={() => {
                playClick();
                setMenuOpen(false);
                router.push('/(tabs)/settings');
              }}
              style={styles.menuRow}
            >
              <View style={styles.menuLeft}>
                <Settings
                  size={16}
                  color={resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6'}
                  strokeWidth={2.5}
                />
                <Text
                  style={{
                    color: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                    textTransform: 'uppercase',
                  }}
                >
                  All Settings
                </Text>
              </View>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

export default function TabsLayout() {
  const { palette, resolvedTheme } = useTheme();
  const { isOnline } = useAuth();
  const insets = useSafeAreaInsets();
  const bottomGutter = Math.max(insets.bottom, 12);
  const [showAccount, setShowAccount] = useState(false);
  const [showPatchNotes, setShowPatchNotes] = useState(false);
  const [availableUpdate, setAvailableUpdate] = useState<{
    version: string;
    url: string;
  } | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    if (!isOnline) return;
    let active = true;
    void checkForAppUpdate().then((res) => {
      if (!active) return;
      if (res.status === 'available' && res.latestVersion && res.updateUrl) {
        setAvailableUpdate({ version: res.latestVersion, url: res.updateUrl });
      } else if (res.status === 'up_to_date') {
        setAvailableUpdate(null);
      }
    });
    return () => {
      active = false;
    };
  }, [isOnline]);

  return (
    <View style={{ flex: 1, backgroundColor: resolvedTheme === 'dark' ? '#0D171C' : palette.polar }}>
      <MobileHeader
        onOpenAccount={() => setShowAccount(true)}
        onOpenPatchNotes={() => setShowPatchNotes(true)}
      />
      {availableUpdate && !bannerDismissed && (
        <View
          style={[
            styles.updateBanner,
            { backgroundColor: palette.blueTint, borderBottomColor: palette.blue },
          ]}
        >
          <Download size={16} color={palette.blueDark} />
          <Text
            numberOfLines={1}
            style={{
              flex: 1,
              color: palette.blueDark,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 12,
            }}
          >
            Update v{availableUpdate.version} available!
          </Text>
          <Pressable
            onPress={() => {
              playClick();
              void Linking.openURL(availableUpdate.url);
            }}
            style={[styles.updateBtn, { backgroundColor: palette.brandAccent }]}
          >
            <Text style={{ color: '#FFFFFF', fontFamily: FONTS.bodyExtraBold, fontSize: 11 }}>
              UPDATE
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              playClick();
              setBannerDismissed(true);
            }}
            hitSlop={8}
          >
            <X size={16} color={palette.blueDark} />
          </Pressable>
        </View>
      )}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
          tabBarInactiveTintColor: palette.wolf,
          tabBarStyle: {
            backgroundColor: palette.snow,
            borderTopColor: palette.swan,
            borderTopWidth: 2,
            height: 58 + bottomGutter,
            paddingBottom: bottomGutter,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontFamily: FONTS.bodyExtraBold,
            fontSize: 10,
            textTransform: 'uppercase',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) => <Home size={20} color={color} />,
          }}
        />
        <Tabs.Screen
          name="import"
          options={{
            title: 'Create',
            tabBarIcon: ({ color }) => <PlusCircle size={20} color={color} />,
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: 'Library',
            tabBarIcon: ({ color }) => <BookOpen size={20} color={color} />,
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color }) => <Settings size={20} color={color} />,
          }}
        />
        <Tabs.Screen
          name="help"
          options={{
            title: 'Help',
            tabBarIcon: ({ color }) => <HelpCircle size={20} color={color} />,
          }}
        />
      </Tabs>

      <AccountModal visible={showAccount} onClose={() => setShowAccount(false)} />
      <PatchNotesModal visible={showPatchNotes} onClose={() => setShowPatchNotes(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  headerSafe: {
    borderBottomWidth: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBtn: {
    width: 42,
    height: 42,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  versionPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  onlineDot: {
    position: 'absolute',
    right: 5,
    top: 5,
    width: 8,
    height: 8,
    borderRadius: 99,
  },
  updateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 2,
  },
  updateBtn: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 44, 96, 0.25)',
    alignItems: 'flex-end',
    paddingRight: 14,
  },
  menuCard: {
    width: 224,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 6,
    gap: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  menuPill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  menuDivider: {
    height: 1,
    marginVertical: 4,
    marginHorizontal: 6,
  },
});
