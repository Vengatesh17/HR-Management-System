# Company — Expo React Native App

A React Native mobile app built with Expo, using a custom `src/` architecture with React Navigation.

## Stack

- **Framework**: Expo (SDK 54) + React Native 0.81
- **Navigation**: React Navigation (native stack)
- **Language**: JavaScript / JSX
- **Entry point**: `index.js` → `App.jsx` → `src/navigation/AppNavigator.jsx`

## Project Structure

```
App.jsx                    # Root component (SafeAreaProvider)
index.js                   # Expo entry point
src/
  navigation/
    AppNavigator.jsx       # Stack navigator setup
  screens/
    IntroScreen.jsx        # Intro / onboarding screen
assets/
  images/                  # Image assets
```

## Running on Replit

The app runs in **web mode** via Expo's Metro bundler:

```bash
npx expo start --web --port 5000
```

The workflow **"Start application"** handles this automatically — just press Run.

## Mobile Development

To run on a real device or emulator:
- `npm run android` — Android emulator
- `npm run ios` — iOS simulator (macOS only)
- Scan the QR code from `npx expo start` with the Expo Go app

## User Preferences
