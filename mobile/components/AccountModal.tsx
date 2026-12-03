import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudOff,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Pencil,
  Upload,
  User,
  UserPlus,
  X,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

interface AccountModalProps {
  visible: boolean;
  onClose: () => void;
}

export function AccountModal({ visible, onClose }: AccountModalProps) {
  const { palette } = useTheme();
  const {
    user,
    username,
    configured,
    isOnline,
    syncing,
    pendingCount,
    lastSyncedAt,
    syncError,
    signIn,
    signUp,
    signOut,
    saveNow,
    loadNow,
    updateUsername,
    requestPasswordReset,
    updatePassword,
  } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [syncAction, setSyncAction] = useState<'save' | 'load' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [changePwError, setChangePwError] = useState<string | null>(null);
  const [changePwSuccess, setChangePwSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || busy) return;
    setError(null);
    setNotice(null);

    if (mode === 'forgot') {
      setBusy(true);
      try {
        const res = await requestPasswordReset(email);
        if (res.error) setError(res.error);
        else {
          playCorrect();
          setNotice('Password reset link sent! Check your email inbox.');
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!password) return;

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signin') {
        const res = await signIn(email, password);
        if (res.error) setError(res.error);
        else {
          playCorrect();
          onClose();
        }
      } else {
        const res = await signUp(email, password);
        if (res.error) setError(res.error);
        else if (res.needsConfirmation) {
          playCorrect();
          setNotice('Account created! Check your email to confirm your address before signing in.');
        } else {
          playCorrect();
          onClose();
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveName = async () => {
    if (!draftName.trim() || busy) return;
    setNameError(null);
    setBusy(true);
    try {
      const res = await updateUsername(draftName);
      if (res.error) setNameError(res.error);
      else {
        playCorrect();
        setEditingName(false);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async () => {
    if (busy) return;
    setChangePwError(null);
    setChangePwSuccess(false);

    if (newPassword.length < 8) {
      setChangePwError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setChangePwError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await updatePassword(newPassword);
      if (res.error) setChangePwError(res.error);
      else {
        playCorrect();
        setNewPassword('');
        setConfirmNewPassword('');
        setChangePwSuccess(true);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <View style={[styles.avatar, { backgroundColor: palette.blueTint }]}>
                  <User size={20} color={palette.blueDark} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.title,
                      { color: palette.brandPrimary, fontFamily: FONTS.display },
                    ]}
                  >
                    {user ? 'Your Account' : 'Penguino Account'}
                  </Text>
                  <Text
                    style={[
                      styles.subtitle,
                      { color: palette.wolf, fontFamily: FONTS.bodyMedium },
                    ]}
                  >
                    {user
                      ? 'Cloud sync enabled via Supabase'
                      : 'Sync your decks, folders, and streaks'}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => {
                  playClick();
                  onClose();
                }}
                style={styles.closeBtn}
              >
                <X size={20} color={palette.wolf} />
              </Pressable>
            </View>

            {!configured ? (
              <View
                style={[
                  styles.banner,
                  { backgroundColor: palette.yellowTint, borderColor: palette.yellow },
                ]}
              >
                <Text
                  style={{
                    color: palette.yellowDark,
                    fontFamily: FONTS.bodyBold,
                    fontSize: 12,
                  }}
                >
                  Supabase keys (EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY) are
                  not configured yet. Everything still saves locally offline.
                </Text>
              </View>
            ) : user ? (
              <View style={{ gap: 14 }}>
                <View
                  style={[
                    styles.infoBox,
                    { backgroundColor: palette.polar, borderColor: palette.swan },
                  ]}
                >
                  <View style={styles.rowBetween}>
                    <Text
                      style={[
                        styles.metaLabel,
                        { color: palette.wolf, fontFamily: FONTS.bodyExtraBold },
                      ]}
                    >
                      Username
                    </Text>
                    {!editingName && (
                      <Pressable
                        onPress={() => {
                          playClick();
                          setDraftName(username ?? '');
                          setNameError(null);
                          setEditingName(true);
                        }}
                        style={styles.inlineEditBtn}
                      >
                        <Pencil size={12} color={palette.blueDark} />
                        <Text
                          style={{
                            color: palette.blueDark,
                            fontFamily: FONTS.bodyExtraBold,
                            fontSize: 11,
                          }}
                        >
                          EDIT
                        </Text>
                      </Pressable>
                    )}
                  </View>

                  {editingName ? (
                    <View style={styles.editRow}>
                      <TextInput
                        value={draftName}
                        onChangeText={setDraftName}
                        placeholder="Enter username"
                        placeholderTextColor={palette.hare}
                        maxLength={32}
                        style={[
                          styles.inlineInput,
                          {
                            backgroundColor: palette.snow,
                            borderColor: palette.blue,
                            color: palette.eel,
                            fontFamily: FONTS.bodyBold,
                          },
                        ]}
                      />
                      <Pressable
                        onPress={() => void handleSaveName()}
                        style={[
                          styles.iconSquare,
                          { backgroundColor: palette.green, borderColor: palette.greenDark },
                        ]}
                      >
                        <Check size={16} color="#FFFFFF" />
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          playClick();
                          setEditingName(false);
                        }}
                        style={[
                          styles.iconSquare,
                          { backgroundColor: palette.snow, borderColor: palette.swan },
                        ]}
                      >
                        <X size={16} color={palette.wolf} />
                      </Pressable>
                    </View>
                  ) : (
                    <Text
                      style={[
                        styles.valueText,
                        { color: palette.eel, fontFamily: FONTS.bodyExtraBold },
                      ]}
                    >
                      {username || 'Account'}
                    </Text>
                  )}

                  {nameError && (
                    <Text style={{ color: palette.redDark, fontSize: 12, marginTop: 4 }}>
                      {nameError}
                    </Text>
                  )}

                  <View
                    style={[
                      styles.divider,
                      { backgroundColor: palette.swan },
                    ]}
                  />

                  <Text
                    style={[
                      styles.metaLabel,
                      { color: palette.wolf, fontFamily: FONTS.bodyExtraBold },
                    ]}
                  >
                    Signed in as
                  </Text>
                  <Text
                    style={[
                      styles.emailText,
                      { color: palette.eel, fontFamily: FONTS.bodyBold },
                    ]}
                  >
                    {user.email}
                  </Text>

                  <View style={styles.syncStatusRow}>
                    {isOnline ? (
                      <Cloud size={15} color={palette.greenDark} />
                    ) : (
                      <CloudOff size={15} color={palette.wolf} />
                    )}
                    <Text
                      style={{
                        color: isOnline ? palette.greenDark : palette.wolf,
                        fontFamily: FONTS.bodyBold,
                        fontSize: 12,
                        flex: 1,
                      }}
                    >
                      {!isOnline
                        ? `Offline · ${pendingCount} pending change(s)`
                        : syncing
                        ? 'Syncing with Supabase...'
                        : lastSyncedAt
                        ? `Synced at ${new Date(lastSyncedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}`
                        : 'Connected to Supabase'}
                    </Text>
                  </View>

                  {syncError && (
                    <Text style={{ color: palette.redDark, fontSize: 12, marginTop: 4 }}>
                      {syncError}
                    </Text>
                  )}
                </View>

                <View
                  style={[
                    styles.infoBox,
                    { backgroundColor: palette.polar, borderColor: palette.swan },
                  ]}
                >
                  <Pressable
                    onPress={() => {
                      playClick();
                      setShowChangePassword((prev) => !prev);
                      setChangePwError(null);
                      setChangePwSuccess(false);
                    }}
                    style={styles.rowBetween}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <KeyRound size={15} color={palette.blueDark} />
                      <Text
                        style={{
                          color: palette.eel,
                          fontFamily: FONTS.bodyExtraBold,
                          fontSize: 12,
                          textTransform: 'uppercase',
                        }}
                      >
                        Change Password
                      </Text>
                    </View>
                    {showChangePassword ? (
                      <ChevronUp size={16} color={palette.wolf} />
                    ) : (
                      <ChevronDown size={16} color={palette.wolf} />
                    )}
                  </Pressable>

                  {showChangePassword && (
                    <View style={{ gap: 10, marginTop: 12 }}>
                      <View>
                        <Text
                          style={[
                            styles.metaLabel,
                            { color: palette.wolf, fontFamily: FONTS.bodyExtraBold },
                          ]}
                        >
                          New Password
                        </Text>
                        <View
                          style={[
                            styles.inputWrap,
                            { backgroundColor: palette.snow, borderColor: palette.swan },
                          ]}
                        >
                          <Lock size={15} color={palette.wolf} />
                          <TextInput
                            value={newPassword}
                            onChangeText={setNewPassword}
                            placeholder="At least 8 characters"
                            placeholderTextColor={palette.hare}
                            secureTextEntry={!showNewPassword}
                            style={[
                              styles.input,
                              { color: palette.eel, fontFamily: FONTS.bodyMedium },
                            ]}
                          />
                          <Pressable onPress={() => setShowNewPassword((p) => !p)}>
                            {showNewPassword ? (
                              <EyeOff size={16} color={palette.wolf} />
                            ) : (
                              <Eye size={16} color={palette.wolf} />
                            )}
                          </Pressable>
                        </View>
                      </View>

                      <View>
                        <Text
                          style={[
                            styles.metaLabel,
                            { color: palette.wolf, fontFamily: FONTS.bodyExtraBold },
                          ]}
                        >
                          Confirm New Password
                        </Text>
                        <View
                          style={[
                            styles.inputWrap,
                            { backgroundColor: palette.snow, borderColor: palette.swan },
                          ]}
                        >
                          <Lock size={15} color={palette.wolf} />
                          <TextInput
                            value={confirmNewPassword}
                            onChangeText={setConfirmNewPassword}
                            placeholder="Re-enter new password"
                            placeholderTextColor={palette.hare}
                            secureTextEntry={!showNewPassword}
                            style={[
                              styles.input,
                              { color: palette.eel, fontFamily: FONTS.bodyMedium },
                            ]}
                          />
                        </View>
                      </View>

                      {changePwError && (
                        <View
                          style={[
                            styles.banner,
                            { backgroundColor: palette.redTint, borderColor: palette.red },
                          ]}
                        >
                          <Text style={{ color: palette.redDark, fontSize: 12, fontWeight: '700' }}>
                            {changePwError}
                          </Text>
                        </View>
                      )}

                      {changePwSuccess && (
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
                          <CheckCircle2 size={15} color={palette.greenDark} />
                          <Text style={{ color: palette.greenDark, fontSize: 12, fontWeight: '700' }}>
                            Password updated!
                          </Text>
                        </View>
                      )}

                      <TactileButton
                        label="Update Password"
                        variant="blue"
                        loading={busy}
                        disabled={!isOnline || busy}
                        onPress={() => void handleChangePassword()}
                        icon={<Check size={15} color={palette.blueDark} />}
                      />
                    </View>
                  )}
                </View>

                <View style={{ gap: 10 }}>
                  <View style={styles.twoCol}>
                    <TactileButton
                      label="Save"
                      variant="blue"
                      loading={syncing && syncAction === 'save'}
                      disabled={!isOnline || syncing}
                      onPress={async () => {
                        playClick();
                        setSyncAction('save');
                        try {
                          await saveNow();
                        } finally {
                          setSyncAction(null);
                        }
                      }}
                      icon={<Upload size={15} color={palette.blueDark} />}
                      style={{ flex: 1 }}
                    />
                    <TactileButton
                      label="Load"
                      variant="green"
                      loading={syncing && syncAction === 'load'}
                      disabled={!isOnline || syncing}
                      onPress={async () => {
                        playClick();
                        setSyncAction('load');
                        try {
                          await loadNow();
                        } finally {
                          setSyncAction(null);
                        }
                      }}
                      icon={<Download size={15} color="#FFFFFF" />}
                      style={{ flex: 1 }}
                    />
                  </View>
                  <TactileButton
                    label="Sign Out"
                    variant="danger"
                    onPress={async () => {
                      playClick();
                      await signOut();
                      onClose();
                    }}
                    icon={<LogOut size={15} color="#FFFFFF" />}
                  />
                </View>
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                <View
                  style={[
                    styles.tabSwitch,
                    { backgroundColor: palette.polar, borderColor: palette.swan },
                  ]}
                >
                  <Pressable
                    onPress={() => {
                      playClick();
                      setMode('signin');
                      setConfirmPassword('');
                      setError(null);
                      setNotice(null);
                    }}
                    style={[
                      styles.tabBtn,
                      mode === 'signin' && { backgroundColor: palette.snow },
                    ]}
                  >
                    <LogIn
                      size={14}
                      color={mode === 'signin' ? palette.blueDark : palette.wolf}
                    />
                    <Text
                      style={{
                        color: mode === 'signin' ? palette.blueDark : palette.wolf,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 12,
                      }}
                    >
                      SIGN IN
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      playClick();
                      setMode('signup');
                      setError(null);
                      setNotice(null);
                    }}
                    style={[
                      styles.tabBtn,
                      mode === 'signup' && { backgroundColor: palette.snow },
                    ]}
                  >
                    <UserPlus
                      size={14}
                      color={mode === 'signup' ? palette.blueDark : palette.wolf}
                    />
                    <Text
                      style={{
                        color: mode === 'signup' ? palette.blueDark : palette.wolf,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 12,
                      }}
                    >
                      CREATE ACCOUNT
                    </Text>
                  </Pressable>
                </View>

                <View>
                  <Text
                    style={[
                      styles.metaLabel,
                      { color: palette.eel, fontFamily: FONTS.bodyExtraBold },
                    ]}
                  >
                    Email
                  </Text>
                  <View
                    style={[
                      styles.inputWrap,
                      { backgroundColor: palette.polar, borderColor: palette.swan },
                    ]}
                  >
                    <Mail size={16} color={palette.wolf} />
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      placeholder="you@example.com"
                      placeholderTextColor={palette.hare}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      style={[
                        styles.input,
                        { color: palette.eel, fontFamily: FONTS.bodyMedium },
                      ]}
                    />
                  </View>
                </View>

                {mode !== 'forgot' && (
                  <View>
                    <Text
                      style={[
                        styles.metaLabel,
                        { color: palette.eel, fontFamily: FONTS.bodyExtraBold },
                      ]}
                    >
                      Password
                    </Text>
                    <View
                      style={[
                        styles.inputWrap,
                        { backgroundColor: palette.polar, borderColor: palette.swan },
                      ]}
                    >
                      <Lock size={16} color={palette.wolf} />
                      <TextInput
                        value={password}
                        onChangeText={setPassword}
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
                    {mode === 'signin' && (
                      <Pressable
                        onPress={() => {
                          playClick();
                          setMode('forgot');
                          setError(null);
                          setNotice(null);
                        }}
                        style={{ alignSelf: 'flex-end', marginTop: 6 }}
                      >
                        <Text
                          style={{
                            color: palette.blueDark,
                            fontFamily: FONTS.bodyBold,
                            fontSize: 12,
                          }}
                        >
                          Forgot Password?
                        </Text>
                      </Pressable>
                    )}
                  </View>
                )}

                {mode === 'signup' && (
                  <View>
                    <Text
                      style={[
                        styles.metaLabel,
                        { color: palette.eel, fontFamily: FONTS.bodyExtraBold },
                      ]}
                    >
                      Confirm Password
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
                        placeholder="Re-enter your password"
                        placeholderTextColor={palette.hare}
                        secureTextEntry={!showConfirm}
                        style={[
                          styles.input,
                          { color: palette.eel, fontFamily: FONTS.bodyMedium },
                        ]}
                      />
                      <Pressable onPress={() => setShowConfirm((p) => !p)}>
                        {showConfirm ? (
                          <EyeOff size={18} color={palette.wolf} />
                        ) : (
                          <Eye size={18} color={palette.wolf} />
                        )}
                      </Pressable>
                    </View>
                  </View>
                )}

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

                {notice && (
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
                    <CheckCircle2 size={16} color={palette.greenDark} />
                    <Text
                      style={{
                        color: palette.greenDark,
                        fontSize: 12,
                        fontWeight: '700',
                        flex: 1,
                      }}
                    >
                      {notice}
                    </Text>
                  </View>
                )}

                <TactileButton
                  label={
                    mode === 'forgot'
                      ? 'Send Reset Link'
                      : mode === 'signin'
                      ? 'Sign In'
                      : 'Create Account'
                  }
                  variant="accent"
                  loading={busy}
                  onPress={() => void handleSubmit()}
                  icon={
                    mode === 'forgot' ? (
                      <Mail size={16} color="#FFFFFF" />
                    ) : mode === 'signin' ? (
                      <LogIn size={16} color="#FFFFFF" />
                    ) : (
                      <UserPlus size={16} color="#FFFFFF" />
                    )
                  }
                />

                {mode === 'forgot' && (
                  <Pressable
                    onPress={() => {
                      playClick();
                      setMode('signin');
                      setError(null);
                      setNotice(null);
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
                      Back to Sign In
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </ScrollView>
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
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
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
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
  },
  infoBox: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  inlineEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  inlineInput: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 14,
  },
  iconSquare: {
    width: 34,
    height: 34,
    borderWidth: 2,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    fontSize: 15,
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  emailText: {
    fontSize: 13,
  },
  syncStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  tabSwitch: {
    flexDirection: 'row',
    borderWidth: 2,
    borderRadius: 12,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 38,
    borderRadius: 9,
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
