// eBatwa — App Navigator
import React, { useEffect, useState, useCallback } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { walletExists } from '../crypto/keystore';
import { useWalletStore } from '../store/walletStore';
import { TabBar } from './TabBar';
import { colors } from '../theme/colors';
import { LoadingOverlay } from '../components/LoadingOverlay';

import { WelcomeScreen } from '../screens/WelcomeScreen';
import { CreateWalletScreen } from '../screens/CreateWalletScreen';
import { ImportWalletScreen } from '../screens/ImportWalletScreen';
import { BiometricSetupScreen } from '../screens/BiometricSetupScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { SendScreen } from '../screens/SendScreen';
import { ReceiveScreen } from '../screens/ReceiveScreen';
import { ActivityScreen } from '../screens/ActivityScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ScanQRCodeScreen } from '../screens/ScanQRCodeScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = {
  headerShown: false,
  cardStyle: { backgroundColor: colors.background },
};

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Send" component={SendScreen} />
      <Tab.Screen name="Activity" component={ActivityScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export function AppNavigator(): React.JSX.Element {
  const [hasWallet, setHasWallet] = useState<boolean | null>(null);
  const initWallet = useWalletStore((state) => state.initWallet);

  const checkWallet = useCallback(async () => {
    const exists = await walletExists();
    setHasWallet(exists);
  }, []);

  useEffect(() => {
    checkWallet();
  }, [checkWallet]);

  useEffect(() => {
    if (hasWallet) {
      initWallet();
    }
  }, [hasWallet, initWallet]);

  if (hasWallet === null) {
    return <LoadingOverlay visible message="Checking wallet vault..." />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOptions}>
        {hasWallet ? (
          <>
            <Stack.Screen name="BiometricSetup" component={BiometricSetupScreen} />
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Receive" component={ReceiveScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Scan" component={ScanQRCodeScreen} options={{ presentation: 'modal' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="CreateWallet" component={CreateWalletScreen} />
            <Stack.Screen name="ImportWallet" component={ImportWalletScreen} />
            <Stack.Screen name="BiometricSetup" component={BiometricSetupScreen} />
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Receive" component={ReceiveScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Scan" component={ScanQRCodeScreen} options={{ presentation: 'modal' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
