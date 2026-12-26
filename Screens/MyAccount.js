import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useNavigation} from '@react-navigation/native';
import {useLanguage} from '../context/languageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {apiUrl} from '../config/api';
import {colors, fonts, radius, shadow, CATEGORIES} from '../theme';

const {width} = Dimensions.get('window');

const MyAccount = () => {
  const {language, translations} = useLanguage();
  const navigation = useNavigation();
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [userName, setUserName] = React.useState('Guest');

  React.useEffect(() => {
    const checkLogin = async () => {
      try {
        const firstName = await AsyncStorage.getItem('firstName');
        const lastName = await AsyncStorage.getItem('lastName');
        const token = await AsyncStorage.getItem('token');

        if (token && firstName) {
          setUserName(`${firstName} ${lastName || ''}`.trim());
          setIsLoggedIn(true);
        } else {
          setIsLoggedIn(false);
        }
      } catch (err) {
        console.error('Failed to get user info from storage', err);
      }
    };
    checkLogin();
  }, []);

  const handleDeleteAccount = async () => {
  try {
    const email = await AsyncStorage.getItem('email');
    if (!email) {
      alert('No user found');
      return;
    }

    const token = await AsyncStorage.getItem('token');
    const response = await fetch(
      apiUrl(`/users/${email}`),
      {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );

    if (response.status === 401) {
      // Session expired: the server only deletes an account for its signed-in owner.
      await AsyncStorage.multiRemove(['token', 'email', 'role', 'firstName', 'lastName']);
      setIsLoggedIn(false);
      alert('Please log in again, then delete your account.');
      navigation.navigate('Login');
      return;
    }

    const result = await response.json();
    if (result.success) {
      alert('Account deleted successfully');

      // Clear all user data and navigate to Home
      await AsyncStorage.clear();
      setIsLoggedIn(false);
      navigation.navigate('Home');
    } else {
      alert('Failed to delete account');
    }
  } catch (error) {
    console.error('Error deleting account:', error);
    alert('Error deleting account');
  }
};

  
  const confirmDelete = () => {
    Alert.alert(
      language === 'te' ? 'ఖాతాను తొలగించాలా?' : 'Delete account?',
      language === 'te'
        ? 'మీ ఖాతా శాశ్వతంగా తొలగించబడుతుంది.'
        : 'Your account will be permanently deleted. This cannot be undone.',
      [
        { text: language === 'te' ? 'రద్దు' : 'Cancel', style: 'cancel' },
        { text: language === 'te' ? 'తొలగించు' : 'Delete', style: 'destructive', onPress: handleDeleteAccount },
      ],
    );
  };

   const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('email');
      await AsyncStorage.removeItem('role');
      await AsyncStorage.removeItem('firstName');
      await AsyncStorage.removeItem('lastName');
      setIsLoggedIn(false);
      navigation.navigate('Home');
    } catch (error) {
      console.error("Error logging out: ", error);
    }
  };



  const te = language === 'te';
  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w.charAt(0).toUpperCase())
    .join('') || 'Q';

  const MenuRow = ({ icon, label, onPress, danger, last }) => (
    <TouchableOpacity style={[styles.menuRow, !last && styles.menuRowBorder]} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.menuIcon, danger && styles.menuIconDanger]}>
        <Icon name={icon} size={18} color={danger ? colors.danger : colors.brand} />
      </View>
      <Text style={[styles.menuText, danger && { color: colors.danger }]}>{label}</Text>
      <Icon name="chevron-right" size={18} color={colors.inkMuted} />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.wrapper} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} hitSlop={8}>
          <Icon name="arrow-left" size={20} color={colors.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>{te ? 'నా ఖాతా' : 'My Account'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          {isLoggedIn ? (
            <Text style={styles.avatarText}>{initials}</Text>
          ) : (
            <Icon name="user" size={26} color={colors.brand} />
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.userName} numberOfLines={1}>{isLoggedIn ? userName : te ? 'అతిథి' : 'Guest'}</Text>
          <Text style={styles.userSub}>
            {isLoggedIn ? (te ? 'Q News కి స్వాగతం' : 'Welcome to Q News') : te ? 'లైక్ చేయడానికి లాగిన్ అవ్వండి' : 'Log in to like and comment'}
          </Text>
        </View>
      </View>

      {!isLoggedIn ? (
        <View style={styles.authRow}>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.primaryBtnText}>{translations.logIn}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('SignUp')}>
            <Text style={styles.secondaryBtnText}>{translations.signUp}</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>{te ? 'విభాగాలు' : 'Sections'}</Text>
      <View style={styles.grid}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.value}
            style={styles.gridItem}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('Category', { category: cat.value })}
          >
            <View style={styles.gridIcon}>
              <Icon name={cat.icon} size={18} color={colors.brand} />
            </View>
            <Text style={styles.gridText} numberOfLines={1}>{te ? cat.te : cat.en}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>{te ? 'మరిన్ని' : 'More'}</Text>
      <View style={styles.menuCard}>
        <MenuRow icon="book-open" label={te ? 'ఈ-పేపర్' : 'E-Paper'} onPress={() => navigation.navigate('Paper')} />
        <MenuRow icon="trending-up" label={te ? 'ట్రెండింగ్' : 'Trending'} onPress={() => navigation.navigate('Trending')} />
        <MenuRow icon="file-text" label={te ? 'నిబంధనలు & షరతులు' : 'Terms & Conditions'} onPress={() => navigation.navigate('Terms')} last={!isLoggedIn} />
        {isLoggedIn ? (
          <>
            <MenuRow icon="log-out" label={te ? 'లాగ్ అవుట్' : 'Logout'} onPress={handleLogout} />
            <MenuRow icon="trash-2" label={te ? 'నా ఖాతాను తొలగించు' : 'Delete My Account'} onPress={confirmDelete} danger last />
          </>
        ) : null}
      </View>

      <Text style={styles.footer}>© {new Date().getFullYear()} Q Group Media</Text>
    </ScrollView>
  );
};

export default MyAccount;

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 40 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    ...shadow,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.brandSoft,
    borderWidth: 2,
    borderColor: colors.brandLine,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: { fontFamily: fonts.bold, fontSize: 20, color: colors.brand },
  userName: { fontFamily: fonts.semibold, fontSize: 18, color: colors.ink },
  userSub: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkMuted, marginTop: 2 },
  authRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  primaryBtn: {
    flex: 1,
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: { color: colors.white, fontFamily: fonts.semibold, fontSize: 15 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryBtnText: { color: colors.ink, fontFamily: fonts.semibold, fontSize: 15 },
  sectionTitle: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.inkMuted,
    marginTop: 24,
    marginBottom: 10,
    marginLeft: 4,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  gridItem: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  gridIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  gridText: { flex: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.ink },
  menuCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
  },
  menuRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.line },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuIconDanger: { backgroundColor: '#fef2f2' },
  menuText: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  footer: { textAlign: 'center', marginTop: 28, fontFamily: fonts.regular, fontSize: 12, color: colors.inkMuted },
});
