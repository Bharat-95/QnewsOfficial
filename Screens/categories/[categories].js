import React, {useEffect, useState, useRef, useCallback} from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  Dimensions,
  StyleSheet,
  StatusBar,
  Platform,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/Feather';
import {useLanguage} from '../../context/languageContext';
import {useNavigation, useRoute} from '@react-navigation/native';
import StoryPage from '../../components/StoryPage';
import {apiUrl} from '../../config/api';
import {colors, fonts, radius, shadow, categoryLabel, matchesCategory} from '../../theme';

const {height} = Dimensions.get('window');

const Category = ({setShowBottom, setShowHeader}) => {
  const navigation = useNavigation();
  const route = useRoute();
  const {category} = route.params || {};
  const [newsList, setNewsList] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const scrollY = useRef(new Animated.Value(0)).current;
  const {language} = useLanguage();
  const [pageH, setPageH] = useState(height);

  const handleTap = () => {
    setShowBottom?.(prev => {
      const next = !prev;
      if (next) setTimeout(() => setShowBottom(false), 3000);
      return next;
    });

    setShowHeader?.(prev => {
      const next = !prev;
      if (next) setTimeout(() => setShowHeader(false), 3000);
      return next;
    });
  };

  const fetchNews = useCallback(() => {
    setRefreshing(true);
    return axios
      .get(apiUrl('/newsEn'))
      .then(res => {
        const rows = Array.isArray(res.data?.data) ? res.data.data : [];
        const approved = rows
          .filter(i => i.status === 'Approved' && matchesCategory(i.category, category))
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setNewsList(approved);
      })
      .catch(err => console.error('Error fetching news:', err))
      .finally(() => {
        setRefreshing(false);
        setLoading(false);
      });
  }, [category]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const title = categoryLabel(category, language);

  const renderItem = ({item, index}) => (
    <StoryPage
      item={item}
      index={index}
      scrollY={scrollY}
      language={language}
      onTap={handleTap}
        pageHeight={pageH}
      viewsUrl={`https://www.qnews.in/news/${item.newsId}`}
    />
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <Image source={require('../../assets/Logo.png')} style={styles.loadingLogo} />
      </View>
    );
  }

  if (newsList.length === 0) {
    return (
      <View style={styles.center}>
        <View style={styles.emptyIcon}>
          <Icon name="inbox" size={28} color={colors.brand} />
        </View>
        <Text style={styles.emptyTitle}>{title}</Text>
        <Text style={styles.emptyText}>
          {language === 'te' ? 'ఈ విభాగంలో ఇంకా వార్తలు లేవు.' : 'No news in this section yet.'}
        </Text>
        <TouchableOpacity style={styles.emptyButton} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.emptyButtonText}>{language === 'te' ? 'హోమ్‌కి వెళ్ళండి' : 'Go to Home'}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container} onLayout={e => { const h = Math.round(e.nativeEvent.layout.height); if (h && h !== pageH) setPageH(h); }}>
      <Animated.FlatList
        data={newsList}
        renderItem={renderItem}
        keyExtractor={(item, idx) => String(item.newsId || idx)}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={pageH}
        snapToAlignment="start"
        decelerationRate={Platform.OS === 'ios' ? 'fast' : 0.8}
        scrollEventThrottle={16}
        disableIntervalMomentum
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: true},
        )}
        getItemLayout={(_, index) => ({ length: pageH, offset: pageH * index, index })}
        initialNumToRender={3}
        maxToRenderPerBatch={5}
        windowSize={5}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchNews} tintColor={colors.brand} colors={[colors.brand]} />}
      />
    </View>
  );
};

export default Category;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.paper},
  center: {
    flex: 1,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  loadingLogo: {width: 120, height: 120, resizeMode: 'contain'},
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {fontFamily: fonts.bold, fontSize: 20, color: colors.ink, marginBottom: 4},
  emptyText: {fontFamily: fonts.regular, fontSize: 14, color: colors.inkMuted, textAlign: 'center'},
  emptyButton: {
    marginTop: 18,
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingHorizontal: 22,
    paddingVertical: 11,
  },
  emptyButtonText: {color: colors.white, fontFamily: fonts.semibold, fontSize: 14},
  titleChip: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    ...shadow,
  },
  titleText: {color: colors.brand, fontFamily: fonts.semibold, fontSize: 12},
});
