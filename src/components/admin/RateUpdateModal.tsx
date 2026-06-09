import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { cardShadow, colors } from '@/src/constants/theme';

const SCREEN_BG = '#FFF9EE';

type Props = {
  visible: boolean;
  goldRate: string;
  silverRate: string;
  saving: boolean;
  onChangeGold: (v: string) => void;
  onChangeSilver: (v: string) => void;
  onClose: () => void;
  onSave: () => void;
};

export default function RateUpdateModal({
  visible,
  goldRate,
  silverRate,
  saving,
  onChangeGold,
  onChangeSilver,
  onClose,
  onSave,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Update Rates</Text>
          <Text style={styles.subtitle}>Set today&apos;s gold & silver price per gram</Text>

          <Text style={styles.label}>Gold Rate (24K) / gram</Text>
          <View style={styles.inputShell}>
            <Text style={styles.rupee}>₹</Text>
            <TextInput
              style={styles.input}
              value={goldRate}
              onChangeText={onChangeGold}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={colors.greyLight}
            />
          </View>

          <Text style={styles.label}>Silver Rate / gram</Text>
          <View style={styles.inputShell}>
            <Text style={styles.rupee}>₹</Text>
            <TextInput
              style={styles.input}
              value={silverRate}
              onChangeText={onChangeSilver}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={colors.greyLight}
            />
          </View>

          <Pressable
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={onSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.saveBtnText}>Save Rates</Text>
            )}
          </Pressable>

          <Pressable style={styles.cancelBtn} onPress={onClose} disabled={saving}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 32,
    ...cardShadow,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.darkText,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: colors.greyMuted,
    marginTop: 4,
    marginBottom: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.grey,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 4,
  },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SCREEN_BG,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(244,196,48,0.35)',
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  rupee: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.darkText,
    marginRight: 6,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 18,
    fontWeight: '600',
    color: colors.darkText,
  },
  saveBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primaryMaroon,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 4,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.greyMuted,
  },
});
