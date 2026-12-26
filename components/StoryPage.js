// One full-screen news story, used by Home, Category and Trending.
// Tap anywhere to show the header and bottom bar (handled by onTap).
import React, { memo, useState } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Like from './Like';
import ShareButton from './Share';
import Speak from './Speak';
import {
  colors,
  radius,
  shadow,
  fonts,
  fontFor,
  headlineSize,
  headlineLineHeight,
  bodySize,
  bodyLineHeight,
  categoryLabel,
  stripHtml,
  timeAgo,
  formatDateTime,
  reporterOf,
} from '../theme';

const { width, height: windowHeight } = Dimensions.get('window');
const LOGO = require('../assets/Logo.png');
const SHEET_OVERLAP = 22;
// Top-to-bottom shade so white status bar icons stay readable on light photos.
// 32 thin slices with an eased curve, so the shade has no visible bands.
const FADE_STEPS = Array.from({ length: 32 }, (_, i) => +(0.42 * Math.pow(1 - i / 32, 1.6)).toFixed(3));
const IMAGE_HEIGHT = Math.min(width * 0.62, windowHeight * 0.36) + SHEET_OVERLAP;

const Avatar = ({ photo, name, size = 40, logo }) => {
  const [failed, setFailed] = useState(false);
  const initial = (name || 'Q').trim().charAt(0).toUpperCase();
  if (logo) {
    return (
      <View style={[styles.avatar, styles.avatarLogo, { width: size, height: size, borderRadius: size / 2 }]}>
        <Image source={LOGO} style={{ width: size * 0.72, height: size * 0.72, resizeMode: 'contain' }} />
      </View>
    );
  }
  if (photo && !failed) {
    return (
      <Image
        source={{ uri: photo }}
        onError={() => setFailed(true)}
        style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
      />
    );
  }
  return (
    <View style={[styles.avatar, styles.avatarFallback, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={styles.avatarInitial}>{initial}</Text>
    </View>
  );
};

const StoryPage = ({ item, index, scrollY, language, onTap, pageHeight = windowHeight, viewsUrl }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const insets = useSafeAreaInsets();
  const te = language === 'te';
  const inputRange = [(index - 1) * pageHeight, index * pageHeight, (index + 1) * pageHeight];
  const opacity = scrollY
    ? scrollY.interpolate({ inputRange, outputRange: [0.4, 1, 0.4], extrapolate: 'clamp' })
    : 1;
  const scale = scrollY
    ? scrollY.interpolate({ inputRange, outputRange: [0.96, 1, 0.96], extrapolate: 'clamp' })
    : 1;

  const headline = te ? item.headlineTe || item.headlineEn : item.headlineEn || item.headlineTe;
  const body = stripHtml(te ? item.newsTe || item.newsEn : item.newsEn || item.newsTe);
  const reporter = reporterOf(item);
  const reporterName = te ? reporter.nameTe || reporter.nameEn : reporter.nameEn;
  const label = categoryLabel(item.category, language);

  return (
    <TouchableWithoutFeedback onPress={onTap}>
      <Animated.View style={[styles.page, { height: pageHeight, opacity, transform: [{ scale }] }]}>
        <View style={[styles.imageWrapper, { height: IMAGE_HEIGHT + insets.top }]}>
          {item.image && !imageFailed ? (
            <>
              <Image
                source={{ uri: item.image }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
                blurRadius={18}
              />
              <View style={styles.imageDim} />
              <Image
                source={{ uri: item.image }}
                style={styles.imageFull}
                resizeMode="contain"
                onError={() => setImageFailed(true)}
              />
            </>
          ) : (
            <View style={[styles.image, styles.imageFallback]}>
              <Image source={LOGO} style={styles.fallbackLogo} />
            </View>
          )}
          <View pointerEvents="none" style={[styles.statusFade, { height: insets.top + 36 }]}>
            {FADE_STEPS.map((o, i) => (
              <View key={i} style={{ flex: 1, backgroundColor: `rgba(12,10,9,${o})` }} />
            ))}
          </View>
        </View>

        <View style={styles.sheet}>
          <View style={styles.tagRow}>
            <View style={styles.logoBadge}>
              <Image source={LOGO} style={styles.logo} />
            </View>
            {label ? (
              <View style={styles.categoryChip}>
                <Text style={styles.categoryText} numberOfLines={1}>
                  {label}
                </Text>
              </View>
            ) : null}
            <View style={{ flex: 1 }} />
            <View style={styles.agoPill}>
              <Text style={styles.agoText}>{timeAgo(item.createdAt, language)}</Text>
            </View>
          </View>
          <View style={styles.metaRow}>
            <Avatar photo={reporter.photo} name={reporterName || 'Q News'} logo={!reporterName} />
            <View style={styles.metaText}>
              <Text style={styles.reporterName} numberOfLines={1}>
                {reporterName || 'Q News'}
                {reporter.area ? <Text style={styles.reporterArea}>{`, ${reporter.area}`}</Text> : null}
              </Text>
              <Text style={styles.dateText} numberOfLines={1}>
                {formatDateTime(item.createdAt)}
              </Text>
            </View>
          </View>

          <Text
            style={[
              styles.headline,
              {
                fontFamily: fontFor(language, 'headline'),
                fontSize: headlineSize(language),
                lineHeight: headlineLineHeight(language),
              },
            ]}
            numberOfLines={4}
          >
            {headline}
          </Text>

          <View style={styles.actions}>
            <Like newsId={item.newsId} initialLikes={item.likes} initialLikedBy={item.likedBy} />
            <View style={styles.actionDivider} />
            <Speak newsText={body} language={te ? 'te' : 'en'} />
            <View style={styles.actionDivider} />
            <ShareButton newsData={item} language={language} />
          </View>

          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            <Text
              style={[
                styles.body,
                {
                  fontFamily: fontFor(language, 'body'),
                  fontSize: bodySize(language),
                  lineHeight: bodyLineHeight(language),
                },
              ]}
            >
              {body}
            </Text>
          </ScrollView>
        </View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

export default memo(StoryPage);
export { Avatar };

const styles = StyleSheet.create({
  page: {
    width,
    backgroundColor: colors.paper,
  },
  imageWrapper: {
    width: '100%',
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  imageFull: { position: 'absolute', top: 0, left: 0, right: 0, bottom: SHEET_OVERLAP },
  statusFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  imageDim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(28,25,23,0.18)' },
  imageFallback: {
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackLogo: { width: 72, height: 72, resizeMode: 'contain', opacity: 0.5 },
  tagRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  logoBadge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  logo: { width: 24, height: 24, resizeMode: 'contain' },
  categoryChip: {
    maxWidth: width * 0.6,
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  categoryText: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  sheet: {
    flex: 1,
    marginTop: -SHEET_OVERLAP,
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: 16,
    paddingHorizontal: 18,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: { borderWidth: 2, borderColor: colors.brandLine, marginRight: 10 },
  avatarFallback: { backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
  avatarLogo: { backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { color: colors.brand, fontFamily: fonts.bold, fontSize: 14 },
  metaText: { flex: 1, minWidth: 0 },
  reporterName: { color: colors.ink, fontFamily: fonts.semibold, fontSize: 14 },
  reporterArea: { color: colors.inkMuted, fontFamily: fonts.regular },
  dateText: { color: colors.inkMuted, fontFamily: fonts.regular, fontSize: 11, marginTop: 1 },
  agoPill: {
    marginLeft: 8,
    backgroundColor: colors.paper,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.line,
  },
  agoText: { color: colors.inkSoft, fontFamily: fonts.medium, fontSize: 11 },
  headline: { color: colors.ink, marginBottom: 12 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 4,
    paddingHorizontal: 6,
    marginBottom: 12,
    minHeight: 52,
  },
  actionDivider: { width: 1, height: 22, backgroundColor: colors.line },
  bodyScroll: { flex: 1 },
  bodyContent: { paddingBottom: 140 },
  body: { color: colors.inkSoft },
});
