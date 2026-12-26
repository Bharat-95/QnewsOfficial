import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '../context/languageContext';
import { colors, fonts, radius, shadowStrong } from '../theme';

const TABS = [
  { route: 'Trending', icon: 'trending-up', en: 'Trending', te: 'ట్రెండింగ్' },
  { route: 'Home', icon: 'home', en: 'Home', te: 'హోమ్' },
  { route: 'Paper', icon: 'book-open', en: 'E-Paper', te: 'ఈ-పేపర్' },
];

const Bottom = ({ current }) => {
  const navigation = useNavigation();
  const { language } = useLanguage();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { bottom: insets.bottom + 14 }]} pointerEvents="box-none">
      <View style={styles.bar}>
        {TABS.map(tab => {
          const active = current === tab.route;
          return (
            <TouchableOpacity
              key={tab.route}
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => navigation.navigate(tab.route)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Icon name={tab.icon} size={20} color={active ? colors.white : colors.inkSoft} />
              <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
                {language === 'te' ? tab.te : tab.en}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default Bottom;

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 999,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 6,
    gap: 4,
    ...shadowStrong,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    height: 44,
    borderRadius: radius.pill,
  },
  tabActive: { backgroundColor: colors.brand },
  label: { fontFamily: fonts.medium, fontSize: 13, color: colors.inkSoft },
  labelActive: { color: colors.white, fontFamily: fonts.semibold },
});
