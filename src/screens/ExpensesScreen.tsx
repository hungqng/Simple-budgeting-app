import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/PrimaryButton';
import { type ExpenseCategory, type ExpenseItem, useBudget } from '../context/BudgetContext';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Expenses'>;

const sectionMeta: { category: ExpenseCategory; title: string; sub: string }[] = [
  {
    category: 'essential',
    title: 'Essential',
    sub: 'Housing, food, insurance, and other must-haves.',
  },
  {
    category: 'savings',
    title: 'Savings',
    sub: 'Retirement, emergency fund, debt payoff, investments.',
  },
  {
    category: 'optional',
    title: 'Optional',
    sub: 'Dining, entertainment, subscriptions, and the rest.',
  },
];

function ExpenseSectionList({
  title,
  sub,
  items,
  category,
  onAdd,
  onUpdate,
  onRemove,
}: {
  title: string;
  sub: string;
  items: ExpenseItem[];
  category: ExpenseCategory;
  onAdd: (c: ExpenseCategory) => void;
  onUpdate: (c: ExpenseCategory, id: string, field: 'name' | 'amount', v: string) => void;
  onRemove: (c: ExpenseCategory, id: string) => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSub}>{sub}</Text>
      </View>
      {items.map((item) => (
        <View key={item.id} style={styles.row}>
          <View style={styles.nameCell}>
            <TextInput
              value={item.name}
              onChangeText={(t) => onUpdate(category, item.id, 'name', t)}
              style={styles.input}
              placeholder="Name"
              placeholderTextColor={theme.color.textMuted}
            />
          </View>
          <View style={styles.amtCell}>
            <Text style={styles.dollarSm}>$</Text>
            <TextInput
              value={item.amount}
              onChangeText={(t) => onUpdate(category, item.id, 'amount', t)}
              style={[styles.input, styles.inputAmt]}
              placeholder="0"
              placeholderTextColor={theme.color.textMuted}
              keyboardType="decimal-pad"
            />
            <Pressable
              onPress={() => onRemove(category, item.id)}
              style={({ pressed }) => [styles.trash, pressed && { opacity: 0.6 }]}
              hitSlop={8}
              accessibilityLabel={`Remove ${item.name || 'line'}`}
            >
              <Text style={styles.trashText}>×</Text>
            </Pressable>
          </View>
        </View>
      ))}
      <Pressable
        onPress={() => onAdd(category)}
        style={({ pressed }) => [styles.addLink, pressed && { opacity: 0.7 }]}
      >
        <Text style={styles.addText}>+ Add {title.toLowerCase()} line</Text>
      </Pressable>
    </View>
  );
}

export function ExpensesScreen({ navigation }: Props) {
  const { essential, savings, optional, addExpense, updateExpense, removeExpense } = useBudget();
  const byCat = { essential, savings, optional };

  const onAdd = useCallback((c: ExpenseCategory) => addExpense(c), [addExpense]);
  const onUpdate = useCallback(
    (c: ExpenseCategory, id: string, field: 'name' | 'amount', v: string) => {
      updateExpense(c, id, field, v);
    },
    [updateExpense]
  );
  const onRemove = useCallback(
    (c: ExpenseCategory, id: string) => {
      removeExpense(c, id);
    },
    [removeExpense]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <View style={styles.body}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.hint}>
            All amounts are monthly. Use a label that makes sense to you. Percentages on the
            summary are based on net if you entered it; otherwise on gross.
          </Text>
          {sectionMeta.map((s) => {
            const list = byCat[s.category];
            return (
              <ExpenseSectionList
                key={s.category}
                title={s.title}
                sub={s.sub}
                items={list}
                category={s.category}
                onAdd={onAdd}
                onUpdate={onUpdate}
                onRemove={onRemove}
              />
            );
          })}
        </ScrollView>
        <View style={styles.footer}>
          <PrimaryButton label="View summary" onPress={() => navigation.navigate('Summary')} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.color.background,
  },
  body: { flex: 1 },
  scroll: {
    padding: theme.space.md,
    paddingBottom: theme.space.lg,
  },
  hint: {
    color: theme.color.textMuted,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: theme.space.lg,
  },
  card: {
    backgroundColor: theme.color.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.color.border,
    padding: theme.space.md,
    marginBottom: theme.space.md,
  },
  cardHead: { marginBottom: theme.space.md },
  cardTitle: {
    color: theme.color.text,
    fontSize: 18,
    fontWeight: '700',
  },
  cardSub: { color: theme.color.textMuted, fontSize: 14, marginTop: 4, lineHeight: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    marginBottom: theme.space.sm,
  },
  nameCell: {
    flex: 1.1,
  },
  amtCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.color.background,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.color.border,
    paddingLeft: 8,
  },
  input: { fontSize: 16, color: theme.color.text, paddingVertical: 10, paddingHorizontal: 8 },
  inputAmt: { flex: 1, paddingLeft: 0, textAlign: 'right' },
  dollarSm: { color: theme.color.textMuted, fontSize: 15 },
  trash: { paddingHorizontal: 6, paddingVertical: 4 },
  trashText: { color: theme.color.danger, fontSize: 22, fontWeight: '400' },
  addLink: { alignSelf: 'flex-start', marginTop: 4, paddingVertical: 4 },
  addText: { color: theme.color.accent, fontSize: 15, fontWeight: '600' },
  footer: {
    padding: theme.space.md,
    backgroundColor: theme.color.background,
    borderTopWidth: 1,
    borderTopColor: theme.color.border,
  },
});
