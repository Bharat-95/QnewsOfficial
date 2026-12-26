import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useLanguage } from '../context/languageContext';
import {useNavigation} from '@react-navigation/native';
import { apiUrl } from '../config/api';
import { AuthHeader, Field, Checkbox, PrimaryButton, ErrorBox, authStyles } from '../components/AuthUI';



const SignUp = () => {
  const { language } = useLanguage(); // Access language context

  const navigation = useNavigation();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('+91 ');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isChecked, setIsChecked] = useState(false);

  const userRole = 'User';

  const handleSubmit = async () => {
 if (!firstName || !lastName || !email || !password || !confirmPassword) {
  setError(language === 'te' ? 'దయచేసి అన్ని అవసరమైన ఫీల్డ్స్ పూరించండి' : 'Please fill out all required fields');
  return;
}


  if (password !== confirmPassword) {
    setError(language === 'te' ? 'పాస్‌వర్డ్లు సరిపోలడం లేదు' : 'Passwords do not match');
    return;
  }

  if (!isChecked) {
    setError(language === 'te' ? 'దయచేసి షరతులను అంగీకరించండి' : 'Please accept the Terms and Conditions');
    return;
  }

  const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;
  if (!passwordRegex.test(password)) {
    setError(language === 'te'
      ? 'పాస్‌వర్డ్‌లో పెద్ద అక్షరం, చిన్న అక్షరం, సంఖ్య, ప్రత్యేక అక్షరం ఉండాలి'
      : 'Password must include uppercase, lowercase, number, and special character');
    return;
  }

 let formattedPhone = null;

if (phoneNumber.trim() !== '' && phoneNumber.trim() !== '+91') {
  const cleanedPhone = phoneNumber.replace(/\s/g, '');
  const digitsOnly = cleanedPhone.replace(/\D/g, '');

  if (!/^91\d{10}$/.test(digitsOnly)) {
    setError(language === 'te' ? 'సరైన 10 అంకెల భారత ఫోన్ నంబర్ ఇవ్వండి' : 'Enter valid 10-digit Indian phone number');
    return;
  }

  formattedPhone = `+${digitsOnly}`;
}


  setError('');
  setLoading(true);

  try {
    const response = await axios.post(
      apiUrl('/auth/signup'),
      {
        email: email.trim().toLowerCase(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: formattedPhone,
        role: userRole,
      },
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


      navigation.navigate("Home");
      
    } else {
      setError(language === 'te' ? 'సైన్ అప్ విఫలమైంది. మళ్లీ ప్రయత్నించండి.' : (response.data.message || 'Sign Up failed. Please try again.'));
    }
  } catch (err) {
    console.error('SignUp Error:', err.response?.data || err.message);
    setError(language === 'te' ? 'నెట్‌వర్క్ లోపం. మళ్లీ ప్రయత్నించండి.' : 'Network error. Please try again.');
  } finally {
    setLoading(false);
  }
};


  const te = language === 'te';

  return (
    <KeyboardAvoidingView style={authStyles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={authStyles.blobTop} pointerEvents="none" />
      <View style={authStyles.blobBottom} pointerEvents="none" />
      <ScrollView contentContainerStyle={authStyles.scroll} keyboardShouldPersistTaps="handled">
        <AuthHeader
          title={te ? 'నమోదు' : 'Create account'}
          subtitle={te ? 'Q News లో చేరండి' : 'Join Q News in less than a minute'}
          onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        />

        <View style={authStyles.card}>
          <ErrorBox message={error} />
          <View style={localStyles.row}>
            <Field
              style={localStyles.half}
              label={te ? 'మొదటి పేరు' : 'First name'}
              icon="user"
              placeholder={te ? 'మొదటి పేరు' : 'First'}
              value={firstName}
              onChangeText={setFirstName}
              textContentType="givenName"
            />
            <Field
              style={localStyles.half}
              label={te ? 'చివరి పేరు' : 'Last name'}
              placeholder={te ? 'చివరి పేరు' : 'Last'}
              value={lastName}
              onChangeText={setLastName}
              textContentType="familyName"
            />
          </View>
          <Field
            label={te ? 'ఈమెయిల్' : 'Email address'}
            icon="mail"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            textContentType="emailAddress"
          />
          <Field
            label={te ? 'ఫోన్ నంబర్ (ఐచ్చికం)' : 'Phone number (optional)'}
            icon="phone"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
          />
          <Field
            label={te ? 'పాస్‌వర్డ్' : 'Password'}
            icon="lock"
            placeholder={te ? 'పాస్‌వర్డ్' : 'At least 8 characters'}
            secure
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            textContentType="newPassword"
          />
          <Field
            label={te ? 'పాస్‌వర్డ్‌ను నిర్ధారించండి' : 'Confirm password'}
            icon="lock"
            placeholder={te ? 'మళ్ళీ నమోదు చేయండి' : 'Type it again'}
            secure
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            autoCapitalize="none"
            textContentType="newPassword"
          />
          <Checkbox checked={isChecked} onToggle={() => setIsChecked(!isChecked)}>
            {te ? 'నేను ' : 'I agree to the '}
            <Text style={authStyles.link} onPress={() => navigation.navigate('Terms')}>
              {te ? 'నిబంధనలు మరియు షరతులు' : 'Terms and Conditions'}
            </Text>
            {te ? ' అంగీకరిస్తున్నాను' : ''}
          </Checkbox>
          <PrimaryButton title={te ? 'నమోదు' : 'Sign Up'} onPress={handleSubmit} loading={loading} />
        </View>

        <View style={authStyles.footer}>
          <Text style={authStyles.footerText}>
            {te ? 'ఖాతా కలిగి ఉన్నారా? ' : 'Already have an account? '}
            <Text style={authStyles.link} onPress={() => navigation.navigate('Login')}>
              {te ? 'ప్రవేశించండి' : 'Log In'}
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const localStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
});


export default SignUp;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingVertical: 20,
  },
  logo: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#d97706',
  },
  inputContainer: {
    width: '80%',
    gap: 20,
  },
  input: {
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    borderColor: '#d97706',
    color: '#333',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#d97706',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxChecked: {
    backgroundColor: '#d97706',
  },
  checkboxCheckmark: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  checkboxLabel: {
    fontSize: 14,
  },
  linkText: {
    color: '#d97706',
    textDecorationLine: 'underline',
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
  },
  signUpButton: {
    backgroundColor: '#d97706',
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  signUpButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  loginRedirect: {
    marginTop: 20,
  },
}); 
