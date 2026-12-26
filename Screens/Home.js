import React, { useEffect, useState, useRef, useMemo } from 'react';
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
  ScrollView,
  TouchableWithoutFeedback,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import { useLanguage } from '../context/languageContext';
import Like from '../components/Like';
import ShareButton from '../components/Share';
import Views from '../components/Views';
import Speak from '../components/Speak';
import StoryPage from '../components/StoryPage';
import { colors, fonts, radius, shadow } from '../theme';
import { WebView } from 'react-native-webview';
import {
  BannerAd,
  BannerAdSize,
  TestIds,
  MobileAds
} from 'react-native-google-mobile-ads';
import {
  InterstitialAd,
  AdEventType,
} from 'react-native-google-mobile-ads';
import { apiUrl } from '../config/api';

const { width, height } = Dimensions.get('window');

const interstitialAdUnitId = 'ca-app-pub-5147970592590624/3108591013'; // your real ad unit

const interstitial = InterstitialAd.createForAdRequest(interstitialAdUnitId, {
  requestNonPersonalizedAdsOnly: true,
});

MobileAds()
  .initialize()
  .then(() => {
    console.log('AdMob initialized');
  });

const stripHtmlTags = html => {
  if (!html || typeof html !== 'string') return ''; // handle undefined/null/non-string

  let text = html.replace(/<\/?[^>]+(>|$)/g, '');
  text = text
    .replace(/&nbsp;/g, '')
        .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\u00a0/g, '')
    .replace(/\&/g, '')
    .replace(/\ /g, '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, "'");
  return text;
};

const getLineHeight = lang => (Platform.OS === 'ios' ? (lang === 'te' ? 30 : 28) : lang === 'te' ? 24 : 22);
const getLineHeight1 = lang => (Platform.OS === 'ios' ? (lang === 'te' ? 34 : 30) : lang === 'te' ? 24 : 22);

const formatDate = dateString => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
};

const getHeadlineFontSize = lang => (Platform.OS === 'ios' ? (lang === 'te' ? 22 : 18) : lang === 'te' ? 20 : 15);
const getDescriptionFontSize = lang => (Platform.OS === 'ios' ? (lang === 'te' ? 19 : 17) : lang === 'te' ? 16 : 14);

const getFontFamily = (lang, type) => {
  if (lang === 'te') {
    return type === 'headline'
      ? Platform.OS === 'ios' ? 'Ramaraja' : 'Ramaraja-Regular'
      : Platform.OS === 'ios' ? 'Mandali' : 'Mandali-Regular';
  } else {
    return type === 'headline' ? 'Poppins-SemiBold' : 'Poppins-Regular';
  }
};

const Home = ({ setShowBottom, setShowHeader, onInitialDataLoaded }) => {
  const [newsList, setNewsList] = useState([]);
  const [videos, setVideos] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const { language } = useLanguage();
  const [pageH, setPageH] = useState(height);
  const scrollY = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const [playingVideoId, setPlayingVideoId] = useState(null);
  const [greetings, setGreetings] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const handleTap = () => {
    setShowBottom(prev => {
      const next = !prev;
      if (next) setTimeout(() => setShowBottom(false), 3000);
      return next;
    });
    setShowHeader(prev => {
      const next = !prev;
      if (next) setTimeout(() => setShowHeader(false), 3000);
      return next;
    });
  };

  const scrollCount = useRef(0);
  const lastShownIndex = useRef(-1);

useEffect(() => {
  const unsubscribe = interstitial.addAdEventListener(AdEventType.LOADED, () => {
    interstitial.show();
  });

  return () => unsubscribe();
}, []);




  const fetchGreetings = async () => {
    try {
      const res = await axios.get(apiUrl('/newsEn/greetings/get'));
      const data = res.data?.data || [];
      const validGreetings = data.filter(item => item.createdAt && !isNaN(new Date(item.createdAt)));
      if (data.length !== validGreetings.length) {
        console.log('Invalid createdAt in some greetings:', data.filter(item => !item.createdAt || isNaN(new Date(item.createdAt))));
      }
      setGreetings(validGreetings);
    } catch (error) {
      if (error?.response?.status === 404) {
        setGreetings([]);
        return;
      }

      console.log('Fetch Greetings Error:', error);
    }
  };

  const fetchNews = async () => {
    try {
      const res = await axios.get(apiUrl('/newsEn/latest50'));
      const feed = Array.isArray(res.data?.data) ? res.data.data : [];
      const validItems = feed.filter(i => i.createdAt && !isNaN(new Date(i.createdAt)));
      const approvedItems = validItems.filter(i => i.status === 'Approved');
      const itemsToRender = (approvedItems.length > 0 ? approvedItems : validItems)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      if (feed.length !== itemsToRender.length) {
        console.log(
          'Skipped news items:',
          feed.filter(i => !i.createdAt || isNaN(new Date(i.createdAt))),
        );
      }

      setNewsList(itemsToRender);
    } catch (error) {
      console.log('Fetch News Error:', error);
    }
  };

  const fetchVideos = async () => {
    try {
      const res = await axios.get(apiUrl('/video'));
      setVideos(res.data?.data || []);
    } catch (error) {
      console.log('Fetch Videos Error:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchNews(), fetchVideos(), fetchGreetings()]);
    setLoaded(true);
    setRefreshing(false);
    flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
  };

  useEffect(() => {
    const fetchData = async () => {
      await onRefresh();
      onInitialDataLoaded?.();
    };
    fetchData();
  }, [onInitialDataLoaded]);

  const combinedList = useMemo(() => {
  const allItems = [...newsList, ...greetings]
    .filter(item => item.createdAt && !isNaN(new Date(item.createdAt)))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 100); // 👈 Now we limit AFTER sorting all news + greetings

  const list = [];
  let videoIndex = 0;

  for (let i = 0; i < allItems.length; i++) {
    list.push(allItems[i]);

    if ((i + 1) % 5 === 0 && videoIndex < videos.length) {
      list.push({ type: 'video', ...videos[videoIndex++] });
    }
  }

  // Videos not placed between stories go at the end, so the feed is never
  // empty while there are videos (for example on a day with no news yet).
  while (videoIndex < videos.length) {
    list.push({ type: 'video', ...videos[videoIndex++] });
  }

  return list;
}, [newsList, greetings, videos]);


  useEffect(() => {
    console.log('Combined List First 3 Items:', combinedList.slice(0, 3));
  }, [combinedList]);

  const renderItem = ({ item, index }) => {
    const inputRange = [(index - 1) * pageH, index * pageH, (index + 1) * pageH];
    const opacity = scrollY.interpolate({ inputRange, outputRange: [0, 1, 0], extrapolate: 'clamp' });
    const scale = scrollY.interpolate({ inputRange, outputRange: [0.95, 1, 0.95], extrapolate: 'clamp' });

    if (item.type === 'video') {
      const isPlaying = playingVideoId === item.videoId;
      console.log('Video Item:', { videoId: item.videoId, isPlaying });
      return (
        <Animated.View style={[styles.page, { height: pageH, opacity }]}>
          <View style={styles.videoContainer}>
            {isPlaying ? (
              <WebView
                key={item.videoId}
                style={styles.video}
                source={{ uri: `https://www.youtube.com/embed/${item.videoId}?autoplay=1&playsinline=1` }}
                javaScriptEnabled
                domStorageEnabled
                allowsFullscreenVideo
                allowsInlineMediaPlayback
                mediaPlaybackRequiresUserAction={false}
                useWebKit={Platform.OS === 'ios'}
                androidHardwareAcceleration={Platform.OS === 'android'}
                scalesPageToFit={true}
                setBuiltInZoomControls={false}
                onError={e => console.log('WebView Error:', e)}
                onMessage={e => console.log('WebView Message:', e.nativeEvent.data)}
                onLoad={() => console.log('WebView Loaded:', item.videoId)}
                onLayout={e => console.log('WebView Layout:', e.nativeEvent.layout)}
              />
            ) : (
              <TouchableOpacity
                style={styles.thumbnailContainer}
                onPress={() => {
                  console.log('Play button pressed for videoId:', item.videoId);
                  setPlayingVideoId(item.videoId);
                }}
              >
                {item.videoId ? (
                  <Image
                    source={{ uri: `https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg` }}
                    style={styles.thumbnail}
                    resizeMode="cover"
                    onError={e => console.log('Thumbnail Error:', e)}
                  />
                ) : (
                  <View style={[styles.thumbnail, { backgroundColor: '#eee' }]}>
                    <Text style={styles.errorText}>Invalid Video ID</Text>
                  </View>
                )}
                <View style={styles.playButton}>
                  <Text style={styles.playButtonText}>▶</Text>
                </View>
                <View style={styles.youtubeTag}>
                  <Text style={styles.youtubeTagText}>YouTube</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.videoDescriptionContainer}>
            <View style={styles.videoBadge}>
              <Text style={styles.videoBadgeText}>{language === 'te' ? 'వీడియో' : 'VIDEO'}</Text>
            </View>
            <Text style={styles.videoTitle} numberOfLines={3}>{item.title || 'Q News'}</Text>
            <ScrollView contentContainerStyle={styles.videoDescriptionContent} showsVerticalScrollIndicator={false}>
              {item.description ? (
                <Text style={styles.videoDescription}>{item.description}</Text>
              ) : null}
            </ScrollView>
          </View>
        </Animated.View>
      );
    }

  

    if (item.greetingId) {
      return (
        <View style={[styles.page, { height: pageH, padding: 0 }]}>
          {item.mediaType === 'image' ? (
            <Image
              source={{ uri: item.fileUrl }}
              style={{ width: '100%', height: '100%', resizeMode: 'cover' }}
            />
          ) : (
            <WebView
              source={{ uri: item.fileUrl }}
              style={{ width: '100%', height: '100%' }}
              mediaPlaybackRequiresUserAction={false}
              allowsInlineMediaPlayback
            />
          )}
        </View>
      );
    }

    return (
      <StoryPage
        item={item}
        index={index}
        scrollY={scrollY}
        language={language}
        onTap={handleTap}
        pageHeight={pageH}
        viewsUrl={`/news/${item.newsId}`}
      />
    );
  };

  return (
    <View style={styles.container} onLayout={e => { const h = Math.round(e.nativeEvent.layout.height); if (h && h !== pageH) setPageH(h); }}>
      <Animated.FlatList
     onMomentumScrollEnd={({ nativeEvent }) => {
  const index = Math.round(nativeEvent.contentOffset.y / pageH);
  if (index !== 0 && index % 10 === 0 && index !== lastShownIndex.current) {
    lastShownIndex.current = index;
    console.log('Showing interstitial at:', index);
    interstitial.load();
  }
}}

        ref={flatListRef}
        data={combinedList}
        renderItem={renderItem}
        keyExtractor={(_, idx) => idx.toString()}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={pageH}
        snapToAlignment="start"
        decelerationRate={Platform.OS === 'ios' ? 'fast' : 0.8}
        scrollEventThrottle={16}
        disableIntervalMomentum
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        getItemLayout={(_, index) => ({ length: pageH, offset: pageH * index, index })}
        initialNumToRender={3}
        maxToRenderPerBatch={5}
        windowSize={5}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <TouchableWithoutFeedback onPress={handleTap}>
            <View style={[styles.emptyState, { height: pageH }]}>
              {loaded ? (
                <>
                  <Text style={styles.emptyTitle}>
                    {language === 'te' ? 'ఇంకా వార్తలు లేవు' : 'No news yet'}
                  </Text>
                  <Text style={styles.emptyText}>
                    {language === 'te'
                      ? 'కొత్త వార్తల కోసం కిందకు లాగండి'
                      : 'Pull down to check for new stories'}
                  </Text>
                </>
              ) : (
                <ActivityIndicator size="large" color={colors.brand} />
              )}
            </View>
          </TouchableWithoutFeedback>
        }
      />
    </View>
  );
};

export default Home;

// Styles remain unchanged
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper },
  emptyState: { width, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyTitle: { fontFamily: 'Poppins-SemiBold', fontSize: 18, color: colors.ink, marginBottom: 6, textAlign: 'center' },
  emptyText: { fontFamily: 'Poppins-Regular', fontSize: 14, color: colors.muted || '#78716c', textAlign: 'center' },
  page: {
    width,
    height,
    backgroundColor: 'white',
  },
  imageWrapper: {
    width: '100%',
    height: height * 0.35,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  logo: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 40,
    height: 40,
    backgroundColor: 'white',
    borderRadius: 5,
    padding: 6,
    resizeMode: 'contain',
  },
  fixedHeadlineContainer: {
    paddingHorizontal: 15,
    paddingTop: 6,
    backgroundColor: 'white',
  },
  headline: {
    color: '#E2670A',
    paddingVertical: 4,
  },
  scrollableDescription: {
    flex: 1,
    backgroundColor: 'white',
  },
  descriptionContainer: {
    paddingHorizontal: 15,
    paddingBottom: 30,
  },
  description: {
    color: '#333',
  },
  ButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    bottom: '10%',
    paddingHorizontal: 15,
  },
  videoContainer: {
    width,
    height: height * 0.42,
    backgroundColor: '#0c0a09',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  video: {
    width,
    height: height * 0.42,
    minWidth: width,
    minHeight: height * 0.42,
    backgroundColor: '#0c0a09',
  },
  thumbnailContainer: {
    width,
    height: height * 0.42,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  thumbnail: {
    width,
    height: height * 0.42,
  },
  playButton: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.85)',
    ...shadow,
  },
  playButtonText: {
    fontSize: 28,
    color: 'white',
    textAlign: 'center',
    marginLeft: 4,
  },
  youtubeTag: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  youtubeTagText: { color: 'white', fontFamily: fonts.medium, fontSize: 11 },
  videoDescriptionContainer: {
    flex: 1,
    width,
    backgroundColor: '#1c1917',
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  videoBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 10,
  },
  videoBadgeText: { color: 'white', fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 0.6 },
  videoDescriptionContent: {
    paddingBottom: 140,
  },
  videoTitle: {
    fontSize: 18,
    lineHeight: 26,
    fontFamily: fonts.semibold,
    color: 'white',
    marginBottom: 10,
  },
  videoDescription: {
    color: '#d6d3d1',
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    textAlign: 'center',
  },
});
