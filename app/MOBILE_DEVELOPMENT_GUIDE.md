# React Native Mobile App Setup Guide

## Overview

A complete React Native/Expo-based mobile application has been created as a companion to your existing Blazentra web application. This guide will help you get started with the mobile development.

## Directory Structure

```
blazentra-order-flow/
├── web/                    # Existing web app
└── mobile/                 # New React Native app
    ├── src/
    │   ├── App.tsx        # Main app component with navigation
    │   ├── screens/       # Screen components
    │   ├── components/    # Reusable UI components
    │   ├── contexts/      # CartContext, WishlistContext
    │   ├── lib/           # Utilities, Supabase client
    │   └── types/         # TypeScript types
    ├── package.json
    ├── app.json           # Expo configuration
    ├── tsconfig.json
    ├── .env.example
    └── README.md
```

## Installation

### 1. Prerequisites

Make sure you have the following installed:
- **Node.js 18+** - [Download](https://nodejs.org/)
- **Expo CLI** - `npm install -g expo-cli`
- **iOS Simulator** (macOS only) or **Android Emulator**

### 2. Install Dependencies

```bash
cd mobile
npm install
# or with bun
bun install
```

### 3. Environment Setup

```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_API_URL=http://localhost:3000
```

## Running the App

### Development Server

```bash
npm start
```

This will open the Expo development menu where you can:
- Press `i` to open in iOS Simulator
- Press `a` to open in Android Emulator
- Press `w` to open in web browser
- Press `j` to open in debugger

### Platform-Specific

```bash
# iOS (macOS only)
npm run ios

# Android
npm run android

# Web
npm run web
```

## Architecture Overview

### Navigation Structure

```
RootNavigator
├── Auth (when logged out)
└── TabNavigator (when logged in)
    ├── Home Stack
    │   ├── HomeScreen
    │   ├── PlaceOrderScreen
    │   └── TrackOrderScreen
    ├── Marketplace Stack
    │   └── MarketplaceScreen
    ├── CartScreen
    ├── Orders Stack
    │   └── OrderHistoryScreen
    └── Profile Stack
        ├── ProfileScreen
        ├── VendorDashboardScreen
        ├── RiderDashboardScreen
        └── AdminDashboardScreen
```

### State Management

- **React Context** - Used for cart and wishlist
- **React Query** - Used for data fetching and caching
- **Environment Variables** - Used for configuration

## Key Components Created

### Contexts
- `CartContext.tsx` - Cart state management
- `WishlistContext.tsx` - Wishlist state management

### Screens (Base Implementation)
- `HomeScreen.tsx` - Home page with navigation
- `AuthScreen.tsx` - Authentication
- `CartScreen.tsx` - Shopping cart with totals
- `MarketplaceScreen.tsx` - Product browsing
- `OrderHistoryScreen.tsx` - Order history
- `PlaceOrderScreen.tsx` - Order placement
- `TrackOrderScreen.tsx` - Order tracking
- `ProfileScreen.tsx` - User profile
- Dashboard screens for vendor, rider, and admin

### Reusable Components
- `Button.tsx` - Customizable button component
- `Input.tsx` - Form input with validation
- `Card.tsx` - Product/content card component
- `Badge.tsx` - Status badge component

### Utilities
- `supabase.ts` - Supabase client with secure storage
- `utils.ts` - Helper functions (currency formatting, date formatting, etc.)

## Development Workflow

### Adding a New Screen

1. Create a new file in `src/screens/YourScreen.tsx`:

```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default function YourScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text>Your Screen Content</Text>
    </View>
  );
}
```

2. Add it to the navigation in `src/App.tsx`:

```typescript
<Stack.Screen
  name="YourScreen"
  component={YourScreen}
  options={{ title: 'Your Screen' }}
/>
```

### Using the Cart Context

```typescript
import { useCart } from '@/contexts/CartContext';

export default function MyComponent() {
  const { items, addItem, removeItem, total } = useCart();

  return (
    <View>
      <Text>Total: {total}</Text>
    </View>
  );
}
```

### Calling the API

```typescript
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export default function MyComponent() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*');
      
      if (error) throw error;
      return data;
    },
  });

  // ...
}
```

## Features to Implement

### Phase 1: Core Features
- [ ] Authentication (Email, Phone, Google OAuth)
- [ ] User registration and profile
- [ ] Product browsing with categories
- [ ] Search and filtering
- [ ] Shopping cart functionality

### Phase 2: Order Management
- [ ] Order placement
- [ ] Payment integration (M-Pesa)
- [ ] Order tracking
- [ ] Order history

### Phase 3: Role-Specific Features
- [ ] Vendor dashboard and product management
- [ ] Rider dashboard and delivery management
- [ ] Admin dashboard

### Phase 4: Advanced Features
- [ ] Push notifications
- [ ] Real-time tracking with maps
- [ ] Chat/messaging
- [ ] Analytics and reporting
- [ ] Ratings and reviews

## Styling Guidelines

- Use **React Native StyleSheet** for performance
- Follow the **Tailwind-inspired color scheme** from web app
- Maintain **consistent spacing** (16px base unit)
- Use **safe area insets** for notch and status bar handling
- Support **dark mode** (future enhancement)

## Testing

### Running Tests

```bash
npm test
```

### Debug Tools

- **Expo DevTools** - Built into Expo
- **React DevTools** - For component inspection
- **Redux DevTools** - For state debugging (if using Redux)

## Building for Production

### iOS

```bash
eas build --platform ios
```

### Android

```bash
eas build --platform android
```

### Web

```bash
npm run build
```

## Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   lsof -i :8081
   kill -9 <PID>
   ```

2. **Dependencies not installing**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Emulator not starting**
   - Ensure Android emulator is configured in Android Studio
   - For iOS, ensure Xcode is installed

4. **Supabase connection issues**
   - Verify `.env` file has correct credentials
   - Check network connectivity
   - Ensure Supabase project is active

## Resources

- [React Native Documentation](https://reactnative.dev/)
- [Expo Documentation](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Supabase](https://supabase.com/docs)
- [React Query](https://tanstack.com/query/latest)

## Support & Contribution

For issues, questions, or contributions:
1. Check existing GitHub issues
2. Create a detailed bug report
3. Submit pull requests with tests

## License

MIT - Same as main Blazentra project
