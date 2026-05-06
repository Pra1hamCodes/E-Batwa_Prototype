import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import tw from '../lib/tailwind';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TAB_ICONS: Record<string, keyof typeof MaterialIcons.glyphMap> = {
  Home: 'grid-view',
  Activity: 'history',
  Send: 'swap-horiz',
  Settings: 'security',
};

const TAB_LABELS: Record<string, string> = {
  Home: 'Dashboard',
  Activity: 'Assets',
  Send: 'Transfer',
  Settings: 'Vault',
};

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps): React.JSX.Element {
  const insets = useSafeAreaInsets();

  return (
    <View style={[tw`absolute bottom-0 left-0 w-full bg-surface/90 border-t border-white/5 rounded-t-xl`, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={tw`flex-row justify-around items-center px-4 pt-3`}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const icon = TAB_ICONS[route.name] || 'circle';
          const label = TAB_LABELS[route.name] || route.name;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              activeOpacity={0.7}
              style={[
                tw`flex-col items-center justify-center py-2 px-4 rounded-lg`,
                isFocused ? tw`bg-primary-container/20 shadow-[0_0_15px_rgba(255,86,49,0.3)]` : tw`opacity-60`
              ]}
            >
              <MaterialIcons
                name={icon}
                size={24}
                color={isFocused ? tw.color('primary') : tw.color('on-surface-variant')}
                style={tw`mb-1`}
              />
              <Text
                style={[
                  tw`font-data-mono text-[10px] uppercase font-bold`,
                  isFocused ? tw`text-primary` : tw`text-on-surface-variant`
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
