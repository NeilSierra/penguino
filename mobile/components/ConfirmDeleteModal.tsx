import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Trash2, X } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

interface ConfirmDeleteModalProps {
  visible: boolean;
  heading: string;
  description: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  visible,
  heading,
  description,
  confirmLabel = 'Delete',
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const { palette } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={[styles.iconBox, { backgroundColor: palette.redTint }]}>
            <Trash2 size={24} color={palette.redDark} />
          </View>
          <Text
            style={[styles.heading, { color: palette.brandPrimary, fontFamily: FONTS.display }]}
          >
            {heading}
          </Text>
          <Text
            style={[styles.desc, { color: palette.wolf, fontFamily: FONTS.bodyMedium }]}
          >
            {description}
          </Text>
          <View style={styles.actions}>
            <TactileButton
              label="Cancel"
              icon={<X size={15} color={palette.eel} strokeWidth={2.5} />}
              onPress={() => {
                playClick();
                onCancel();
              }}
              style={{ flex: 1 }}
            />
            <TactileButton
              label={confirmLabel}
              variant="danger"
              icon={<Trash2 size={15} color="#FFFFFF" strokeWidth={2.5} />}
              onPress={() => {
                playClick();
                onConfirm();
              }}
              style={{ flex: 1 }}
            />
          </View>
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
    padding: 24,
    alignItems: 'center',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heading: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 6,
  },
  desc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 18,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
});
