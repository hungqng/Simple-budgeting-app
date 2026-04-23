import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BudgetProvider } from './src/context/BudgetContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <BudgetProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </BudgetProvider>
    </SafeAreaProvider>
  );
}
