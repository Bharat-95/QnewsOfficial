// Shared pieces for the Login and Sign Up screens.
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { colors, fonts, radius, shadow } from '../theme';

export const AuthHeader = ({ title, subtitle, onBack }) => (
  <View style={styles.header}>
    {onBack ? (
      <TouchableOpacity style={styles.back} onPress={onBack} hitSlop={8} accessibilityLabel="Back">
        <Icon name="arrow-left" size={20} color={colors.ink} />
      </TouchableOpacity>
    ) : null}
    <View style={styles.logoWrap}>
      <Image source={require('../assets/Logo.png')} style={styles.logo} />
    </View>
    <Text style={styles.title}>{title}</Text>
    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
  </View>
);

export const Field = ({ label, icon, secure, style, ...inputProps }) => {
  const [hidden, setHidden] = useState(!!secure);
  const [focused, setFocused] = useState(false);
  return (
    <View style={style}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputWrap, focused && styles.inputFocused]}>
        {icon ? <Icon name={icon} size={18} color={focused ? colors.brand : colors.inkMuted} style={styles.inputIcon} /> : null}
        <TextInput
          {...inputProps}
          secureTextEntry={hidden}
          placeholderTextColor={colors.inkMuted}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {secure ? (
          <TouchableOpacity onPress={() => setHidden(h => !h)} hitSlop={10} accessibilityLabel={hidden ? 'Show password' : 'Hide password'}>
            <Icon name={hidden ? 'eye' : 'eye-off'} size={18} color={colors.inkMuted} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

export const Checkbox = ({ checked, onToggle, children }) => (
  <View style={styles.checkRow}>
    <TouchableOpacity
      onPress={onToggle}
      style={[styles.checkbox, checked && styles.checkboxOn]}
      hitSlop={10}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
    >
      {checked ? <Icon name="check" size={14} color={colors.white} /> : null}
    </TouchableOpacity>
    <Text style={styles.checkLabel}>{children}</Text>
  </View>
);

export const PrimaryButton = ({ title, onPress, loading, disabled }) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={loading || disabled}
    style={[styles.button, (loading || disabled) && { opacity: 0.7 }]}
    activeOpacity={0.85}
  >
    {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>{title}</Text>}
  </TouchableOpacity>
);

export const ErrorBox = ({ message }) =>
  message ? (
    <View style={styles.error}>
      <Icon name="alert-circle" size={16} color={colors.danger} />
      <Text style={styles.errorText}>{message}</Text>
    </View>
  ) : null;

export const authStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 28 },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 22,
    gap: 14,
    ...shadow,
  },
  footer: { marginTop: 20, alignItems: 'center' },
  footerText: { fontFamily: fonts.regular, fontSize: 14, color: colors.inkSoft },
  link: { color: colors.brand, fontFamily: fonts.semibold },
  blobTop: {
    position: 'absolute',
    top: -120,
    right: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.brandSoft,
  },
  blobBottom: {
    position: 'absolute',
    bottom: -140,
    left: -100,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: colors.brandSoft,
  },
});

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginBottom: 22 },
  back: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    ...shadow,
  },
  logo: { width: 54, height: 54, resizeMode: 'contain' },
  title: { fontFamily: fonts.bold, fontSize: 26, color: colors.ink },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, color: colors.inkMuted, marginTop: 4, textAlign: 'center' },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.inkSoft, marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    height: 50,
  },
  inputFocused: { borderColor: colors.brand, backgroundColor: colors.white },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.ink, paddingVertical: 0 },
  checkRow: { flexDirection: 'row', alignItems: 'center' },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.brandLine,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkboxOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  checkLabel: { flex: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft },
  button: {
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  buttonText: { color: colors.white, fontFamily: fonts.semibold, fontSize: 16 },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fef2f2',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#fecaca',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorText: { flex: 1, color: colors.danger, fontFamily: fonts.medium, fontSize: 13 },
});
