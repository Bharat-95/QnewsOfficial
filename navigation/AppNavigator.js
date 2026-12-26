import React from 'react';
import { View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Home from '../Screens/Home';
import MyAccount from '../Screens/MyAccount';
import Category from '../Screens/categories/[categories]'
import Login from '../Screens/Login'
import SignUp from '../Screens/SignUp'
import Paper from '../Screens/paper';
import Trending from '../Screens/trending';
import Terms from '../Screens/Terms';

const Stack = createNativeStackNavigator();

// The app draws edge to edge; screens without a full-bleed photo keep their
// content below the status bar and above the gesture bar.
const withInsets = (Screen, background = '#fbf8f5') => {
  const Inset = props => {
    const insets = useSafeAreaInsets();
    return (
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, backgroundColor: background }}>
        <Screen {...props} />
      </View>
    );
  };
  return Inset;
};
const MyAccountScreen = withInsets(MyAccount);
const LoginScreen = withInsets(Login);
const SignUpScreen = withInsets(SignUp);
const PaperScreen = withInsets(Paper);
const TermsScreen = withInsets(Terms, '#ffffff');

const AppNavigator = ({ setShowBottom, setShowHeader, onHomeReady }) => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Home">
      {props => (
        <Home
          {...props}
          setShowBottom={setShowBottom}
          setShowHeader={setShowHeader}
          onInitialDataLoaded={onHomeReady}
        />
      )}
    </Stack.Screen>
    <Stack.Screen name='MyAccount' component={MyAccountScreen}/>
     <Stack.Screen name='Category'>
       {props => <Category {...props} setShowBottom={setShowBottom} setShowHeader={setShowHeader} />}
      </Stack.Screen>
      <Stack.Screen name='Login' component={LoginScreen} />
        <Stack.Screen name='SignUp' component={SignUpScreen} />
        <Stack.Screen name='Paper' component={PaperScreen}/>
          <Stack.Screen name="Trending">
        {props => <Trending {...props} setShowBottom={setShowBottom} setShowHeader={setShowHeader} />}
      </Stack.Screen>
      <Stack.Screen name='Terms' component={TermsScreen}/>
  </Stack.Navigator>
);

export default AppNavigator;
