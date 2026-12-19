import React, { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

// Contexts
import { CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';

// Screens
import HomeScreen from '@/screens/HomeScreen';
import MarketplaceScreen from '@/screens/MarketplaceScreen';
import CartScreen from '@/screens/CartScreen';
import OrderHistoryScreen from '@/screens/OrderHistoryScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import AuthScreen from '@/screens/AuthScreen';
import PrivacyPolicyScreen from '@/screens/PrivacyPolicyScreen';
import { useAuth } from '@/hooks/useAuth';
import PlaceOrderScreen from '@/screens/PlaceOrderScreen';
import TrackOrderScreen from '@/screens/TrackOrderScreen';
import VendorDashboardScreen from '@/screens/vendor/VendorDashboardScreen';
import RiderDashboardScreen from '@/screens/rider/RiderDashboardScreen';
import AdminDashboardScreen from '@/screens/admin/AdminDashboardScreen';

SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const queryClient = new QueryClient();

const HomeStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: {
        backgroundColor: '#fff',
      },
      headerTintColor: '#000',
      headerTitleStyle: {
        fontWeight: '600',
      },
    }}
  >
    <Stack.Screen
      name="HomeMain"
      component={HomeScreen}
      options={{ title: 'Blazentra' }}
    />
    <Stack.Screen
      name="PlaceOrder"
      component={PlaceOrderScreen}
      options={{ title: 'Place Order' }}
    />
    <Stack.Screen
      name="TrackOrder"
      component={TrackOrderScreen}
      options={{ title: 'Track Order' }}
    />
  </Stack.Navigator>
);

const MarketplaceStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: {
        backgroundColor: '#fff',
      },
      headerTintColor: '#000',
      headerTitleStyle: {
        fontWeight: '600',
      },
    }}
  >
    <Stack.Screen
      name="MarketplaceMain"
      component={MarketplaceScreen}
      options={{ title: 'Marketplace' }}
    />
  </Stack.Navigator>
);

const OrderStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: {
        backgroundColor: '#fff',
      },
      headerTintColor: '#000',
      headerTitleStyle: {
        fontWeight: '600',
      },
    }}
  >
    <Stack.Screen
      name="OrderHistoryMain"
      component={OrderHistoryScreen}
      options={{ title: 'Orders' }}
    />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: {
        backgroundColor: '#fff',
      },
      headerTintColor: '#000',
      headerTitleStyle: {
        fontWeight: '600',
      },
    }}
  >
    <Stack.Screen
      name="ProfileMain"
      component={ProfileScreen}
      options={{ title: 'Profile' }}
    />
    <Stack.Screen
      name="VendorDashboard"
      component={VendorDashboardScreen}
      options={{ title: 'Vendor Dashboard' }}
    />
    <Stack.Screen
      name="RiderDashboard"
      component={RiderDashboardScreen}
      options={{ title: 'Rider Dashboard' }}
    />
    <Stack.Screen
      name="AdminDashboard"
      component={AdminDashboardScreen}
      options={{ title: 'Admin Dashboard' }}
    />
  </Stack.Navigator>
);

const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: React.ComponentProps<typeof Ionicons>['name'] = 'home-outline';
        if (route.name === 'Home') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'Marketplace') {
          iconName = focused ? 'storefront' : 'storefront-outline';
        } else if (route.name === 'Cart') {
          iconName = focused ? 'cart' : 'cart-outline';
        } else if (route.name === 'Orders') {
          iconName = focused ? 'list' : 'list-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'person' : 'person-outline';
        }
        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#000',
      tabBarInactiveTintColor: '#999',
      headerShown: false,
    })}
  >
    <Tab.Screen name="Home" component={HomeStack} />
    <Tab.Screen name="Marketplace" component={MarketplaceStack} />
    <Tab.Screen name="Cart" component={CartScreen} />
    <Tab.Screen name="Orders" component={OrderStack} />
    <Tab.Screen name="Profile" component={ProfileStack} />
  </Tab.Navigator>
);

const RootNavigator = ({ isLoggedIn }: { isLoggedIn: boolean }) => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    {isLoggedIn ? (
      <Stack.Screen name="Main" component={TabNavigator} />
    ) : (
      <Stack.Screen
        name="Auth"
        component={AuthScreen}
      />
    )}
    <Stack.Screen
      name="PrivacyPolicy"
      component={PrivacyPolicyScreen}
      options={{
        headerShown: true,
        title: 'Privacy Policy',
        headerBackTitle: 'Back',
        headerTintColor: '#000',
      }}
    />
  </Stack.Navigator>
);

export default function App() {
  const { isLoggedIn, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) SplashScreen.hideAsync();
  }, [isLoading]);

  if (isLoading) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <WishlistProvider>
          <NavigationContainer>
            <RootNavigator isLoggedIn={isLoggedIn} />
          </NavigationContainer>
        </WishlistProvider>
      </CartProvider>
    </QueryClientProvider>
  );
}
