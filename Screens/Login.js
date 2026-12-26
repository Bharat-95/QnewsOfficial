import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLanguage } from '../context/languageContext';
import axios from 'axios';
import { apiUrl } from '../config/api';
import { AuthHeader, Field, Checkbox, PrimaryButton, ErrorBox, authStyles } from '../components/AuthUI';

const Login = ({ navigation }) => {
  const { language } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isChecked, setIsChecked] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          navigation.replace('Home');
        }
      } catch (err) {
        console.error('Error checking token:', err);
      }
    };
    checkToken();
  }, [navigation]);

  const handleSubmit = async () => {
    if (!email || !password) {
      setError('Please fill out all fields');
      return;
    }

    if (!isChecked) {
      setError('Please accept the Terms and Conditions');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await axios.post(
        apiUrl('/auth/signin'),
        { email, password },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        }
      );

      if (response.status === 200) {
        const data = response.data;
        await AsyncStorage.setItem('token', data.token);
        await AsyncStorage.setItem('email', data.user.email);
        await AsyncStorage.setItem('role', data.user.role);
        await AsyncStorage.setItem('firstName', data.user.firstName);
        await AsyncStorage.setItem('lastName', data.user.lastName);
        navigation.replace('Home');
      } else {
        setError('Login failed. Please check your credentials.');
      }
    } catch (err) {
      console.error('Login Error:', err);
      if (err.response && err.response.data && err.response.data.message) {
  const backendMessage = err.response.data.message;

  if (backendMessage.toLowerCase().includes('user not found')) {
    setError('User not found. Please register.');
  } else if (backendMessage.toLowerCase().includes('invalid password')) {
    setError('Password is incorrect.');
  } else {
    setError(backendMessage);
  }
} else {
  setError('Network error. Please try again.');
}
    } finally {
      setLoading(false);
    }
  };

  const te = language === 'te';

  return (
    <KeyboardAvoidingView
      style={authStyles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={authStyles.blobTop} pointerEvents="none" />
      <View style={authStyles.blobBottom} pointerEvents="none" />
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={authStyles.scroll} keyboardShouldPersistTaps="handled">
          <AuthHeader
            title={te ? 'లాగిన్' : 'Welcome back'}
            subtitle={te ? 'మీ ఖాతాలోకి ప్రవేశించండి' : 'Log in to like, comment and save your settings'}
            onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
          />

          <View style={authStyles.card}>
            <ErrorBox message={error} />
            <Field
              label={te ? 'ఈమెయిల్' : 'Email address'}
              icon="mail"
              placeholder={te ? 'మీ ఈమెయిల్' : 'you@example.com'}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
            />
            <Field
              label={te ? 'పాస్‌వర్డ్' : 'Password'}
              icon="lock"
              placeholder={te ? 'పాస్‌వర్డ్' : 'Your password'}
              secure
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              textContentType="password"
            />
            <Checkbox checked={isChecked} onToggle={() => setIsChecked(!isChecked)}>
              {te ? 'నేను ' : 'I agree to the '}
              <Text style={authStyles.link} onPress={() => navigation.navigate('Terms')}>
                {te ? 'నిబంధనలు మరియు షరతులు' : 'Terms and Conditions'}
              </Text>
              {te ? ' అంగీకరిస్తున్నాను' : ''}
            </Checkbox>
            <PrimaryButton title={te ? 'లాగిన్' : 'Log In'} onPress={handleSubmit} loading={loading} />
          </View>

          <View style={authStyles.footer}>
            <Text style={authStyles.footerText}>
              {te ? 'ఖాతా లేదా? ' : 'Don’t have an account? '}
              <Text style={authStyles.link} onPress={() => navigation.navigate('SignUp')}>
                {te ? 'సైన్ అప్' : 'Sign Up'}
              </Text>
            </Text>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default Login;
