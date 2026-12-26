import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
  Alert,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { apiUrl } from '../config/api';
import { useLanguage } from '../context/languageContext';
import { colors, fonts, radius, shadow } from '../theme';

const { width } = Dimensions.get('window');
const GAP = 14;
const CARD_WIDTH = (width - 18 * 2 - GAP) / 2;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthName = m => {
  const n = Number(m);
  return n >= 1 && n <= 12 ? MONTHS[n - 1] : m;
};
const paperTime = p => {
  const n = Number(p.month);
  const month = n >= 1 && n <= 12 ? n - 1 : MONTHS.findIndex(x => String(p.month).toLowerCase().startsWith(x.toLowerCase()));
  return new Date(Number(p.year), Math.max(month, 0), Number(p.date)).getTime() || 0;
};

const PaperCard = ({ item, onPress, latest, te }) => {
  const [failed, setFailed] = useState(false);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cover}>
        {item.thumbnailUrl && !failed ? (
          <Image source={{ uri: item.thumbnailUrl }} style={styles.thumbnail} onError={() => setFailed(true)} />
        ) : (
          <View style={[styles.thumbnail, styles.thumbFallback]}>
            <Icon name="file-text" size={30} color={colors.brand} />
          </View>
        )}
        {latest ? (
          <View style={styles.latestTag}>
            <Text style={styles.latestText}>{te ? 'తాజా' : 'Latest'}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.paperTitle} numberOfLines={1}>
          {`${item.date} ${monthName(item.month)} ${item.year}`}
        </Text>
        <View style={styles.readRow}>
          <Text style={styles.readText}>{te ? 'చదవండి' : 'Read'}</Text>
          <Icon name="arrow-right" size={14} color={colors.brand} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const Paper = () => {
  const navigation = useNavigation();
  const { language } = useLanguage();
  const te = language === 'te';
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPapers = useCallback(async () => {
    try {
      const response = await fetch(apiUrl('/paper'));
      const data = await response.json();
      const list = Array.isArray(data?.data) ? data.data : [];
      setPapers([...list].sort((a, b) => paperTime(b) - paperTime(a)));
    } catch (error) {
      console.error('Error fetching papers:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPapers();
  }, [fetchPapers]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPapers();
    setRefreshing(false);
  };

  const handlePaperClick = paper => {
    if (paper.fileUrl) {
      Linking.openURL(paper.fileUrl).catch(() =>
        Alert.alert('Error', 'Failed to open the PDF file. Please try again.'),
      );
    } else {
      Alert.alert('Error', 'The file URL is missing!');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Image source={require('../assets/Logo.png')} style={styles.loadingLogo} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={papers}
        numColumns={2}
        keyExtractor={(item, idx) => String(item.paperId || idx)}
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} colors={[colors.brand]} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} hitSlop={8}>
              <Icon name="arrow-left" size={20} color={colors.ink} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>Q NEWS</Text>
              <Text style={styles.heading}>{te ? 'ఈ-పేపర్' : 'E-Paper'}</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Icon name="book-open" size={26} color={colors.brand} />
            </View>
            <Text style={styles.emptyTitle}>{te ? 'ఇంకా ఎడిషన్లు లేవు' : 'No editions yet'}</Text>
            <Text style={styles.emptyText}>
              {te ? 'కొత్త ఈ-పేపర్ ఎడిషన్లు ఇక్కడ కనిపిస్తాయి.' : 'New e-paper editions will appear here.'}
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <PaperCard item={item} latest={index === 0} te={te} onPress={() => handlePaperClick(item)} />
        )}
      />
    </View>
  );
};

export default Paper;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper },
  list: { paddingHorizontal: 18, paddingBottom: 120, rowGap: GAP },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 12, paddingBottom: 8, gap: 12 },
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
  kicker: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 2, color: colors.brand },
  heading: { fontFamily: fonts.bold, fontSize: 24, color: colors.ink, lineHeight: 30 },
  loadingContainer: { flex: 1, backgroundColor: colors.paper, justifyContent: 'center', alignItems: 'center' },
  loadingLogo: { width: 120, height: 120, resizeMode: 'contain' },
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
    ...shadow,
  },
  cover: { width: '100%', aspectRatio: 3 / 4, backgroundColor: colors.line },
  thumbnail: { width: '100%', height: '100%', resizeMode: 'cover' },
  thumbFallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brandSoft },
  latestTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  latestText: { color: colors.white, fontFamily: fonts.semibold, fontSize: 11 },
  cardBody: { padding: 12 },
  paperTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
  readRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  readText: { fontFamily: fonts.medium, fontSize: 12, color: colors.brand },
  empty: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 20 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, marginBottom: 4 },
  emptyText: { fontFamily: fonts.regular, fontSize: 14, color: colors.inkMuted, textAlign: 'center' },
});
