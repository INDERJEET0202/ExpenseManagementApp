# Lumina Expense Tracker

*Lumina* is a modern, premium expense management application built with React Native and Expo. It features a robust dual-sync architecture utilizing Supabase for real-time data persistence and authentication, alongside Salesforce. The application aims to deliver a premium user experience with dynamic data visualizations, NativeWind styling, and smooth intuitive micro-animations.

---

## 🚀 Key Features

*   **Expense Tracking & Visualizations:** Interactive native charts and detailed breakdowns of your daily/monthly expenses.
*   **Real-time Synchronization:** Data persistence built with Supabase and architecture to dual-sync with Salesforce mapping.
*   **Secure Authentication:** End-to-end user authentication and session management locally managed with Async Storage.
*   **Premium UI/UX:** Styled rapidly with NativeWind (Tailwind CSS) and animated with `react-native-reanimated` for highly polished bottom navigations and smooth screen transitions.
*   **Fast State Management:** Lightweight, powerful global state handling using `zustand`.

## 🛠 Tech Stack

*   **Framework:** [React Native](https://reactnative.dev/) + [Expo](https://expo.dev/) natively built.
*   **Backend & Auth:** [Supabase](https://supabase.com/) 
*   **Styling:** [NativeWind](https://www.nativewind.dev/) (~TailwindCSS)
*   **State Management:** [Zustand](https://zustand-demo.pmnd.rs/)
*   **UI Components:** `@expo/vector-icons`, `react-native-chart-kit`, `react-native-svg`
*   **Animations:** `react-native-reanimated`, `react-native-gesture-handler`

## 🏃‍♂️ Getting Started

### Prerequisites

Ensure you have the following installed:
*   [Node.js](https://nodejs.org/)
*   [npm](https://www.npmjs.com/) or Yarn
*   [Xcode](https://developer.apple.com/xcode/) (for iOS simulation)
*   [Android Studio](https://developer.android.com/studio) (for Android emulation)

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repository-url>
   cd lumina
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Locate your `.env` file at the root directory and ensure your Supabase parameters and environment endpoints are accurately configured.

### Running the App

This project uses native development builds via Expo Prebuild.

**To run on iOS (Simulator):**
```bash
npm run ios
# or
npx expo run:ios
```

**To run on Android (Emulator):**
```bash
npm run android
# or
npx expo run:android
```

## 📁 Project Structure Highlights

*   `/src/components/`: Reusable, styled UI elements.
*   `/src/screens/`: High-level screen components.
*   `/src/store/`: Zustand global state manager configs.
*   `/src/lib/`: App integrations (e.g. Supabase DB clients).
*   `/ios/` & `/android/`: Generated native platform directories.
