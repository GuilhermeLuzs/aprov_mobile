import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { CircleUserRound, House, Newspaper, Store } from 'lucide-react-native';
import { colors, icon, type } from '../theme';
import type { MainTabParamList } from './types';
import { FeedStackNavigator } from './FeedStackNavigator';
import { HomeStackNavigator } from './HomeStackNavigator';
import { ProfileStackNavigator } from './ProfileStackNavigator';
import { ScanTabButton } from './ScanTabButton';
import { ShopStackNavigator } from './ShopStackNavigator';

const Tab = createBottomTabNavigator<MainTabParamList>();

const NoScreen = () => null;

const SCREENS_WITHOUT_TAB_BAR = new Set(['ReviewDetails']);

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inkFaint,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          display: SCREENS_WITHOUT_TAB_BAR.has(getFocusedRouteNameFromRoute(route) ?? '') ? 'none' : 'flex',
        },
        tabBarLabelStyle: {
          fontFamily: type.micro.family,
          fontSize: type.micro.size,
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          title: 'Início',
          tabBarIcon: ({ color }) => (
            <House color={color} size={icon.size.lg} strokeWidth={icon.strokeWidth} />
          ),
        }}
      />
      <Tab.Screen
        name="FeedTab"
        component={FeedStackNavigator}
        options={{
          title: 'Feed',
          tabBarIcon: ({ color }) => (
            <Newspaper color={color} size={icon.size.lg} strokeWidth={icon.strokeWidth} />
          ),
        }}
      />
      <Tab.Screen
        name="ScanTab"
        component={NoScreen}
        options={{ title: 'Ler QR code', tabBarButton: () => <ScanTabButton /> }}
      />
      <Tab.Screen
        name="ShopTab"
        component={ShopStackNavigator}
        options={{
          title: 'Loja',
          tabBarIcon: ({ color }) => (
            <Store color={color} size={icon.size.lg} strokeWidth={icon.strokeWidth} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStackNavigator}
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => (
            <CircleUserRound color={color} size={icon.size.lg} strokeWidth={icon.strokeWidth} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
