# React Native Mobile App

A React Native version of the Blazentra order and delivery management platform built with Expo.

## Features

- **Customer Interface**: Browse marketplace, place orders, track deliveries
- **Vendor Dashboard**: Manage products, orders, and analytics
- **Rider Dashboard**: Accept deliveries, track routes, manage earnings
- **Admin Panel**: System management and user administration
- **Payment Integration**: M-Pesa payments and wallet management
- **Real-time Tracking**: Live order and delivery tracking
- **Notifications**: Push notifications for orders and updates

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator

### Installation

1. Navigate to the mobile directory:
```bash
cd mobile
```

2. Install dependencies:
```bash
npm install
# or
bun install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Add your Supabase credentials to `.env`:
```
EXPO_PUBLIC_SUPABASE_URL=your_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_key
```

### Running the App

#### Development
```bash
npm start
```

#### iOS
```bash
npm run ios
```

#### Android
```bash
npm run android
```

#### Web
```bash
npm run web
```

## Project Structure

```
mobile/
├── src/
│   ├── App.tsx              # Main app component
│   ├── screens/             # Screen components
│   │   ├── HomeScreen.tsx
│   │   ├── AuthScreen.tsx
│   │   ├── CartScreen.tsx
│   │   └── ...
│   ├── components/          # Reusable components
│   ├── contexts/            # React contexts
│   │   ├── CartContext.tsx
│   │   └── WishlistContext.tsx
│   ├── lib/
│   │   ├── supabase.ts      # Supabase client
│   │   └── utils.ts         # Utility functions
│   └── types/               # TypeScript types
├── package.json
├── app.json
└── tsconfig.json
```

## Key Technologies

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and SDK
- **React Navigation**: Navigation management
- **Supabase**: Backend and database
- **React Query**: Data fetching and caching
- **TypeScript**: Type safety

## Development Guidelines

1. **Component Structure**: Keep components focused and reusable
2. **State Management**: Use contexts for global state (auth, cart, wishlist)
3. **Styling**: Use React Native StyleSheet for performance
4. **API Calls**: Use React Query for data fetching
5. **Error Handling**: Implement proper error boundaries and user feedback

## Features to Implement

- [ ] Authentication (Login/Register/Google OAuth)
- [ ] Product browsing and search
- [ ] Shopping cart functionality
- [ ] Order placement and payment
- [ ] Order tracking with real-time updates
- [ ] Vendor management
- [ ] Rider delivery management
- [ ] Admin dashboard
- [ ] Push notifications
- [ ] User profiles and settings

## Building for Production

### iOS
```bash
eas build --platform ios
```

### Android
```bash
eas build --platform android
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Submit a pull request

## License

MIT

## Support

For issues and questions, please open an issue in the main repository.
