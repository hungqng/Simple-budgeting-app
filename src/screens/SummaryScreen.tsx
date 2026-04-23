import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/PrimaryButton';
import { type ExpenseItem, useBudget } from '../context/BudgetContext';
import { formatCurrency, formatPercent, parseAmount } from '../lib/money';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Summary'>;

function lineAmount(items: ExpenseItem[]): number {
  return items.reduce((sum, e) => sum + parseAmount(e.amount), 0);
}

function lineLabel(e: ExpenseItem): string {
  const t = e.name.trim();
  return t.length > 0 ? t : 'Unnamed';
}

function isVisibleLine(e: ExpenseItem): boolean {
  return parseAmount(e.amount) > 0 || e.name.trim() !== '' || e.amount.trim() !== '';
}

export function SummaryScreen({ navigation }: Props) {
  const {
    essential,
    savings,
    optional,
    monthlyGross,
    monthlyNet,
    hasNet,
    incomeBaseForPercent,
  } = useBudget();

  const { essentialTotal, savingsTotal, optionalTotal, grand } = useMemo(() => {
    const eT = lineAmount(essential);
    const sT = lineAmount(savings);
    const oT = lineAmount(optional);
    return { essentialTotal: eT, savingsTotal: sT, optionalTotal: oT, grand: eT + sT + oT };
  }, [essential, optional, savings]);

  const percentBaseLabel = hasNet && monthlyNet > 0 ? 'net' : 'gross';
  const blocks = useMemo(
    () => [
      { title: 'Essential', list: essential, subtotal: essentialTotal },
      { title: 'Savings', list: savings, subtotal: savingsTotal },
      { title: 'Optional', list: optional, subtotal: optionalTotal },
    ],
    [essential, essentialTotal, optional, optionalTotal, savings, savingsTotal]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.cardKicker}>Monthly (normalized)</Text>
          <View style={styles.incomeRow}>
            <Text style={styles.incomeLabel}>Gross</Text>
            <Text style={styles.incomeVal}>{formatCurrency(monthlyGross)}</Text>
          </View>
          <View style={styles.incomeRow}>
            <Text style={styles.incomeLabel}>Net</Text>
            <Text style={styles.incomeVal}>
              {hasNet && monthlyNet > 0 ? formatCurrency(monthlyNet) : '—'}
            </Text>
          </View>
          <Text style={styles.baseNote}>
            Each expense is shown as a share of your monthly {percentBaseLabel} income
            {incomeBaseForPercent <= 0
              ? ' (enter an income to see percentages).'
              : '.'}
          </Text>
        </View>

        {blocks.map((block) => (
          <View key={block.title} style={styles.card}>
            <Text style={styles.sectionLabel}>{block.title}</Text>
            {block.list.map((e: ExpenseItem) => {
              if (!isVisibleLine(e)) {
                return null;
              }
              const amt = parseAmount(e.amount);
              return (
                <View key={e.id} style={styles.lineRow}>
                  <Text style={styles.lineName} numberOfLines={1}>
                    {lineLabel(e)}
                  </Text>
                  <View style={styles.rightCol}>
                    <Text style={styles.amtText}>{formatCurrency(amt)}</Text>
                    <Text style={styles.pctText}>
                      {formatPercent(amt, incomeBaseForPercent)}
                    </Text>
                  </View>
                </View>
              );
            })}
            <View style={styles.subtotalRow}>
              <Text style={styles.subLabel}>Subtotal</Text>
              <Text style={styles.subVal}>{formatCurrency(block.subtotal)}</Text>
            </View>
          </View>
        ))}

        <View style={styles.card}>
          <View style={styles.lineRow}>
            <Text style={styles.grandLabel}>All expenses</Text>
            <Text style={styles.grandVal}>{formatCurrency(grand)}</Text>
          </View>
        </View>

        <View style={styles.backWrap}>
          <PrimaryButton
            label="Back to income"
            variant="secondary"
            onPress={() => navigation.popToTop()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.color.background },
  scroll: { padding: theme.space.md, paddingBottom: 40 },
  card: {
    backgroundColor: theme.color.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.color.border,
    padding: theme.space.md,
    marginBottom: theme.space.md,
  },
  cardKicker: {
    color: theme.color.textMuted,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 12,
    fontWeight: '600',
  },
  incomeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  incomeLabel: { color: theme.color.text, fontSize: 16, fontWeight: '600' },
  incomeVal: { color: theme.color.text, fontSize: 16, fontVariant: ['tabular-nums'] },
  baseNote: {
    color: theme.color.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  sectionLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    color: theme.color.textMuted,
    fontWeight: '700',
    marginBottom: 10,
  },
  lineRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, gap: 8 },
  lineName: { flex: 1, color: theme.color.text, fontSize: 16 },
  rightCol: { alignItems: 'flex-end' },
  amtText: { color: theme.color.text, fontSize: 16, fontVariant: ['tabular-nums'] },
  pctText: { color: theme.color.textMuted, fontSize: 14, fontVariant: ['tabular-nums'] },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: theme.color.border,
    marginTop: 8,
    paddingTop: 10,
  },
  subLabel: { color: theme.color.textMuted, fontSize: 15, fontWeight: '600' },
  subVal: { color: theme.color.text, fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
  grandLabel: { fontSize: 17, fontWeight: '700', color: theme.color.text },
  grandVal: { fontSize: 17, fontWeight: '700', color: theme.color.text, fontVariant: ['tabular-nums'] },
  backWrap: { marginTop: theme.space.sm, marginBottom: 24 },
});
