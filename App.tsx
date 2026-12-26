import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Platform,
  View,
  Image,
} from 'react-native';
import Header from './components/Header';
import AppNavigator from './navigation/AppNavigator';
import Bottom from './components/Bottom';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import LanguageProvider from './context/languageContext';
import {OneSignal, LogLevel} from 'react-native-onesignal';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {apiUrl} from './config/api';


const navigationRef = createNavigationContainerRef();
// Screens whose story photo runs behind the status bar.
const FULL_BLEED_ROUTES = ['Home', 'Category', 'Trending'];

const App = () => {
  const [currentRoute, setCurrentRoute] = useState<string | undefined>('Home');
  const [showBottom, setShowBottom] = useState(false);
  const [showHeader, setShowHeader] = useState(false);
  const [navigationReady, setNavigationReady] = useState(false);
  const [homeReady, setHomeReady] = useState(false);

    useEffect(() => {
    // Initialize OneSignal
    OneSignal.Debug.setLogLevel(LogLevel.Verbose); // Enable logging for debugging
    OneSignal.initialize('dc0dc5b0-259d-4e15-a368-cabe512df1b8'); // Replace with your OneSignal App ID

    // Request notification permission
    OneSignal.Notifications.requestPermission(true)
      .then((granted: any) => {
        if (granted) {
          console.log('Notification permission granted.');
          sendTokenToBackend(); // Send token only if permission is granted
        } else {
          console.log('Notification permission denied.');
        }
      })
      .catch((error: any) => {
        console.error('Error requesting notification permission:', error);
      });


    // Handle notification clicks
    OneSignal.Notifications.addEventListener('click', (event: any) => {
      console.log('Notification clicked:', event);
    });

    return () => {
      // Cleanup listeners
      OneSignal.Notifications.removeEventListener('click');
    };
  }, []);

  const sendTokenToBackend = async () => {
    try {
      const subscriptionId = await OneSignal.User.pushSubscription.getIdAsync();
      const pushToken = await OneSignal.User.pushSubscription.getTokenAsync();

      if (subscriptionId && pushToken) {
        console.log('Push Subscription ID:', subscriptionId);
        console.log('Push Token:', pushToken);

        const response = await fetch(
          apiUrl('/token/register-token'),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({subscriptionId, pushToken}),
          },
        );

        if (response.ok) {
          console.log('Token registered successfully:', await response.json());
        } else if (response.status === 404) {
          console.log('Token registration endpoint is not available on the current backend.');
        } else {
          console.error(
            'Failed to register token:',
            response.status,
            response.statusText,
          );
        }
      } else {
        console.warn('Push Subscription ID or Token is missing.');
      }
    } catch (error) {
      console.error('Error sending token to backend:', error);
    }
  };


  return (
    <SafeAreaProvider>
    <LanguageProvider>
      {/* Edge to edge: story photos run behind the status bar; other screens add the top inset themselves. */}
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle={FULL_BLEED_ROUTES.includes(currentRoute || '') && navigationReady && homeReady ? 'light-content' : 'dark-content'}
      />
      <View style={styles.safeArea}>
        <NavigationContainer
          ref={navigationRef}
          onReady={() => {
            setNavigationReady(true);
            setCurrentRoute(navigationRef.getCurrentRoute()?.name);
          }}
          onStateChange={() => setCurrentRoute(navigationRef.getCurrentRoute()?.name)}>
          {showHeader && <Header />}
          <AppNavigator
            setShowBottom={setShowBottom}
            setShowHeader={setShowHeader}
            onHomeReady={() => setHomeReady(true)}
          />
          {showBottom && <Bottom current={currentRoute} />}
        </NavigationContainer>
        {!(navigationReady && homeReady) && (
          <View style={styles.launchOverlay}>
            <Image
              source={require('./assets/Logo.png')}
              style={styles.launchLogo}
            />
          </View>
        )}
      </View>
    </LanguageProvider>
    </SafeAreaProvider>
  );
};

export default App;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  launchOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  launchLogo: {
    width: 220,
    height: 220,
    resizeMode: 'contain',
  },
});
