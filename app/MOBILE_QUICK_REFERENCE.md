# 🚀 Blazentra Mobile - Quick Reference Card

## Installation & Setup

```bash
# Navigate to mobile directory
cd mobile

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Add your Supabase credentials to .env
EXPO_PUBLIC_SUPABASE_URL=your_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_key
```

## Running the App

```bash
# Start development server
npm start

# Run on different platforms
npm run ios        # iOS Simulator
npm run android    # Android Emulator
npm run web        # Web Browser
```

## Project Structure

```
mobile/src/
├── screens/          # Page components
├── components/       # Reusable UI components
├── contexts/         # State management (cart, wishlist)
├── hooks/            # Custom hooks (useAuth)
├── lib/              # Utilities & Supabase client
└── types/            # TypeScript definitions
```

## Common Tasks

### Create a New Screen

```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
});

export default function MyScreen() {
  const insets = useSafeAreaInsets();
  return <View style={[styles.container, { paddingTop: insets.top }]} />;
}
```

### Use Cart Context

```typescript
import { useCart } from '@/contexts/CartContext';

const { items, addItem, removeItem, total } = useCart();
```

### Authenticate User

```typescript
import { useAuth } from '@/hooks/useAuth';

const { user, signIn, signUp, signOut, isLoggedIn } = useAuth();
```

### Fetch Data with React Query

```typescript
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

const { data, isLoading, error } = useQuery({
  queryKey: ['products'],
  queryFn: async () => {
    const { data } = await supabase.from('products').select('*');
    return data;
  },
});
```

## UI Components

### Button
```typescript
import { Button } from '@/components/Button';

<Button 
  title="Click Me"
  onPress={() => {}}
  variant="primary"  // 'primary' | 'secondary' | 'danger'
/>
```

### Input
```typescript
import { Input } from '@/components/Input';

<Input
  label="Email"
  placeholder="Enter email"
  value={email}
  onChangeText={setEmail}
  error={error}
/>
```

### Card
```typescript
import { Card } from '@/components/Card';

<Card
  title="Product Name"
  description="Description"
  price={999}
  onPress={() => {}}
/>
```

### Badge
```typescript
import { Badge } from '@/components/Badge';

<Badge 
  label="In Stock" 
  variant="success"  // 'default' | 'success' | 'warning' | 'danger' | 'info'
/>
```

## Utility Functions

```typescript
import { formatCurrency, formatDate } from '@/lib/utils';

formatCurrency(1000)        // "KES 1,000.00"
formatDate(new Date())      // "January 15, 2026"
```

## Environment Variables

Create `.env` file with:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_API_URL=http://localhost:3000
```

## Navigation Structure

```
Root Navigation
├── Auth Screen (logged out)
└── Tab Navigation (logged in)
    ├── Home (Stack: HomeScreen, PlaceOrder, TrackOrder)
    ├── Marketplace
    ├── Cart
    ├── Orders
    └── Profile (Stack: Profile, Vendor, Rider, Admin)
```

## Debugging

```bash
# Open dev menu on device
Shake device or Ctrl+M (Android) / Cmd+D (iOS)

# Enable debug mode
npm start -- --dev-client

# View logs
npm start then press 'j' for debugger
```

## Common Imports

```typescript
// Navigation
import { useNavigation } from '@react-navigation/native';

// Safe Area
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// React Native
import { View, Text, ScrollView, FlatList } from 'react-native';

// Contexts
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';

// Hooks
import { useAuth } from '@/hooks/useAuth';

// Libraries
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
```

## Styling Tips

```typescript
// Use StyleSheet for performance
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
});

// Responsive design
const width = useWindowDimensions().width;

// Safe area handling
const insets = useSafeAreaInsets();
<View style={{ paddingTop: insets.top }} />
```

## Performance Best Practices

- Use `FlatList` instead of `ScrollView` for long lists
- Memoize expensive components with `React.memo()`
- Use `useCallback` for function props
- Implement pagination for large datasets
- Use `useSafeAreaInsets()` for layout

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 8081 in use | `lsof -i :8081` then `kill -9 <PID>` |
| Dependencies error | `rm -rf node_modules && npm install` |
| Emulator won't start | Check Android Studio configuration |
| Supabase not connecting | Verify `.env` credentials |
| TypeScript errors | Run `npm run build` to check |

## Useful Links

- 📱 [React Native Docs](https://reactnative.dev/)
- 🚀 [Expo Docs](https://docs.expo.dev/)
- 🧭 [React Navigation](https://reactnavigation.org/)
- 🗄️ [Supabase Docs](https://supabase.com/docs)
- 📦 [React Query](https://tanstack.com/query/latest)

## Commands Reference

```bash
npm start              # Start dev server
npm run ios           # iOS Simulator
npm run android       # Android Emulator
npm run web           # Web version
npm test              # Run tests
npm run lint          # Lint code
```

---

**Need help?** Check `MOBILE_DEVELOPMENT_GUIDE.md` for detailed documentation
