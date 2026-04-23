import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/PrimaryButton';
import { useBudget } from '../context/BudgetContext';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { theme } from '../theme';
import type { IncomePeriod } from '../lib/money';

type Props = NativeStackScreenProps<RootStackParamList, 'Income'>;

const periodOptions: { key: IncomePeriod; label: string }[] = [
  { key: 'monthly', label: 'Monthly' },
  { key: 'annually', label: 'Annually' },
];

export function IncomeScreen({ navigation }: Props) {
  const { gross, period, net, setGross, setPeriod, setNet } = useBudget();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.hint}>
            Enter your before-tax income. You can add net (take-home) to compare in the
            summary.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Gross income</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.dollar}>$</Text>
              <TextInput
                style={styles.input}
                value={gross}
                onChangeText={setGross}
                placeholder="0.00"
                placeholderTextColor={theme.color.textMuted}
                keyboardType="decimal-pad"
                returnKeyType="next"
                accessibilityLabel="Gross income amount"
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Income period</Text>
            <View style={styles.segmented}>
              {periodOptions.map(({ key, label }) => {
                const on = period === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setPeriod(key)}
                    style={({ pressed }) => [
                      styles.seg,
                      on && styles.segOn,
                      pressed && { opacity: 0.9 },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                  >
                    <Text style={[styles.segText, on && styles.segTextOn]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>
              Net income (optional) <Text style={styles.muted}>take-home, same period</Text>
            </Text>
            <View style={styles.inputWrap}>
              <Text style={styles.dollar}>$</Text>
              <TextInput
                style={styles.input}
                value={net}
                onChangeText={setNet}
                placeholder="Leave empty if not known"
                placeholderTextColor={theme.color.textMuted}
                keyboardType="decimal-pad"
                accessibilityLabel="Net income amount optional"
              />
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            label="Continue to expenses"
            onPress={() => navigation.navigate('Expenses')}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.color.background,
  },
  flex: { flex: 1 },
  scroll: {
    padding: theme.space.md,
    paddingTop: theme.space.lg,
    paddingBottom: theme.space.lg,
  },
  hint: {
    color: theme.color.textMuted,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: theme.space.lg,
  },
  field: {
    marginBottom: theme.space.lg,
  },
  label: {
    color: theme.color.text,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: theme.space.sm,
  },
  muted: {
    color: theme.color.textMuted,
    fontWeight: '400',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.color.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.color.border,
    paddingHorizontal: theme.space.md,
  },
  dollar: {
    fontSize: 17,
    color: theme.color.textMuted,
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 17,
    color: theme.color.text,
    paddingVertical: 14,
  },
  segmented: {
    flexDirection: 'row',
    gap: theme.space.sm,
  },
  seg: {
    flex: 1,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.color.border,
    backgroundColor: theme.color.surface,
    paddingVertical: 12,
    alignItems: 'center',
  },
  segOn: {
    backgroundColor: theme.color.accentLight,
    borderColor: theme.color.accent,
  },
  segText: { fontSize: 16, color: theme.color.textMuted, fontWeight: '500' },
  segTextOn: { color: theme.color.text, fontWeight: '600' },
  footer: {
    padding: theme.space.md,
    backgroundColor: theme.color.background,
    borderTopWidth: 1,
    borderTopColor: theme.color.border,
  },
});
