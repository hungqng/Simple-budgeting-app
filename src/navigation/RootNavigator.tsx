import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { theme } from '../theme';
import { IncomeScreen } from '../screens/IncomeScreen';
import { ExpensesScreen } from '../screens/ExpensesScreen';
import { SummaryScreen } from '../screens/SummaryScreen';

export type RootStackParamList = {
  Income: undefined;
  Expenses: undefined;
  Summary: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: theme.color.background,
    card: theme.color.surface,
    primary: theme.color.accent,
    text: theme.color.text,
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName="Income"
        screenOptions={{
          headerTitleStyle: { fontWeight: '600', fontSize: 17, color: theme.color.text },
          headerShadowVisible: true,
        }}
      >
        <Stack.Screen
          name="Income"
          component={IncomeScreen}
          options={{ title: 'Income', headerBackVisible: false }}
        />
        <Stack.Screen
          name="Expenses"
          component={ExpensesScreen}
          options={{ title: 'Monthly expenses' }}
        />
        <Stack.Screen
          name="Summary"
          component={SummaryScreen}
          options={{ title: 'Summary' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
