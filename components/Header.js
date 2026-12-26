import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '../context/languageContext';
import { colors, fonts, radius, shadowStrong } from '../theme';

const Header = () => {
  const { language, toggleLanguage } = useLanguage();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const te = language === 'te';

  return (
    <View style={[styles.container, { top: insets.top + 8 }]}>
      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => navigation.navigate('MyAccount')}
        accessibilityLabel="Menu and account"
        hitSlop={8}
      >
        <Icon name="menu" size={20} color={colors.ink} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.brand} onPress={() => navigation.navigate('Home')} activeOpacity={0.8}>
        <Image source={require('../assets/Logo.png')} style={styles.logo} accessibilityLabel="Q News" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.langPill}
        onPress={toggleLanguage}
        accessibilityLabel={te ? 'Switch to English' : 'తెలుగులోకి మారండి'}
        hitSlop={8}
      >
        <Icon name="globe" size={14} color={colors.brand} />
        <Text style={styles.langText}>{te ? 'EN' : 'తె'}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 12,
    right: 12,
    height: 60,
    paddingHorizontal: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    zIndex: 999,
    ...shadowStrong,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 46, height: 46, resizeMode: 'contain' },
  brandName: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink, lineHeight: 20 },
  brandAccent: { color: colors.brand },
  tagline: { fontFamily: fonts.regular, fontSize: 10, color: colors.inkMuted, lineHeight: 13 },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.brandSoft,
    borderWidth: 1,
    borderColor: colors.brandLine,
  },
  langText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.brandDark },
});
