// One full-screen news story, used by Home, Category and Trending.
// Tap anywhere to show the header and bottom bar (handled by onTap).
import React, { memo, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  Dimensions,
  Platform,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Like from './Like';
import ShareButton from './Share';
import Speak from './Speak';
import ArticleSheet from './ArticleSheet';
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
// Space kept for the "Read full story" link under clipped text.
const READ_MORE_HEIGHT = 40;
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
  const [bodyBoxHeight, setBodyBoxHeight] = useState(0);
  // Measured from the rendered text, so the phone's text-size setting is respected.
  const [measured, setMeasured] = useState({ lines: 0, lineHeight: 0 });
  const [sheetOpen, setSheetOpen] = useState(false);
  const barEntry = useRef(null);
  useEffect(() => () => barEntry.current && StatusBar.popStackEntry(barEntry.current), []);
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
  const byline = `${reporterName || 'Q News'}${reporter.area ? `, ${reporter.area}` : ''}`;
  const ago = timeAgo(item.createdAt, language);
  const dateLine = [formatDateTime(item.createdAt), ago].filter(Boolean).join(' · ');

  // The story text is fitted to the page instead of scrolling inside it, so a
  // vertical swipe always moves to the next story. Longer stories end with
  // "Read full story", which opens the whole text in its own scrolling sheet.
  const lineHeight = bodyLineHeight(language);
  const usable = Math.max(0, bodyBoxHeight - insets.bottom - 6);
  const realLine = measured.lineHeight || lineHeight;
  const clipped = bodyBoxHeight > 0 && measured.lines > 0 && measured.lines * realLine > usable;
  const visibleLines = clipped ? Math.max(1, Math.floor((usable - READ_MORE_HEIGHT) / realLine)) : undefined;
  // Android's sheet copies the status bar style from the screen behind it when it
  // opens, so switch to dark icons first (white sheet) and restore on close.
  const openSheet = () => {
    if (Platform.OS === 'android') {
      if (!barEntry.current) {
        barEntry.current = StatusBar.pushStackEntry({ barStyle: 'dark-content', animated: false });
      }
      // StatusBar applies its change on the next tick; open after it lands.
      setTimeout(() => setSheetOpen(true), 32);
      return;
    }
    setSheetOpen(true);
  };
  const closeSheet = () => {
    setSheetOpen(false);
    if (barEntry.current) {
      StatusBar.popStackEntry(barEntry.current);
      barEntry.current = null;
    }
  };
  const bodyStyle = [
    styles.body,
    { fontFamily: fontFor(language, 'body'), fontSize: bodySize(language), lineHeight },
  ];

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
            {label ? (
              <View style={styles.categoryChip}>
                <Text style={styles.categoryText} numberOfLines={1}>
                  {label}
                </Text>
              </View>
            ) : null}
            <View style={{ flex: 1 }} />
            <View style={styles.actions}>
              <Like newsId={item.newsId} initialLikes={item.likes} initialLikedBy={item.likedBy} />
              <Speak newsText={body} language={te ? 'te' : 'en'} />
              <ShareButton newsData={item} language={language} />
            </View>
          </View>

          <View style={styles.metaRow}>
            <Avatar photo={reporter.photo} name={reporterName || 'Q News'} logo={!reporterName} size={34} />
            <View style={styles.metaText}>
              <Text style={styles.reporterName} numberOfLines={1}>
                {reporterName || 'Q News'}
                {reporter.area ? <Text style={styles.reporterArea}>{`, ${reporter.area}`}</Text> : null}
              </Text>
              <Text style={styles.dateText} numberOfLines={1}>
                {dateLine}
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

          <View
            style={styles.bodyBox}
            onLayout={e => {
              const h = Math.round(e.nativeEvent.layout.height);
              if (h !== bodyBoxHeight) setBodyBoxHeight(h);
            }}
          >
            {/* Invisible copy of the whole text, only to count its lines. */}
            <Text
              style={[bodyStyle, styles.measure]}
              pointerEvents="none"
              accessible={false}
              importantForAccessibility="no-hide-descendants"
              onTextLayout={e => {
                const ls = e.nativeEvent.lines || [];
                const total = ls.reduce((sum, l) => sum + l.height, 0);
                const next = { lines: ls.length, lineHeight: ls.length ? Math.ceil(total / ls.length) : 0 };
                if (next.lines !== measured.lines || next.lineHeight !== measured.lineHeight) setMeasured(next);
              }}
            >
              {body}
            </Text>
            <Text style={bodyStyle} numberOfLines={visibleLines} ellipsizeMode="tail">
              {body}
            </Text>
            {clipped ? (
              <TouchableOpacity
                onPress={openSheet}
                style={styles.readMore}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text style={styles.readMoreText}>{te ? 'పూర్తి వార్త చదవండి' : 'Read full story'}</Text>
                <Text style={styles.readMoreArrow}>›</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
        {sheetOpen ? (
          <ArticleSheet
            visible
            onClose={closeSheet}
            item={item}
            language={language}
            headline={headline}
            body={body}
            label={label}
            byline={byline}
            dateText={dateLine}
            avatar={<Avatar photo={reporter.photo} name={reporterName || 'Q News'} logo={!reporterName} size={34} />}
          />
        ) : null}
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
  tagRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, minHeight: 36 },
  actions: { flexDirection: 'row', alignItems: 'center', marginRight: -6 },
  categoryChip: {
    maxWidth: width * 0.45,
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
    paddingTop: 12,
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
  headline: { color: colors.ink, marginBottom: 8 },
  bodyBox: { flex: 1, overflow: 'hidden' },
  measure: { position: 'absolute', top: 0, left: 0, right: 0, opacity: 0 },
  readMore: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 14,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.brandSoft,
    borderWidth: 1,
    borderColor: colors.brandLine,
  },
  readMoreText: { color: colors.brand, fontFamily: fonts.semibold, fontSize: 13 },
  readMoreArrow: { color: colors.brand, fontFamily: fonts.semibold, fontSize: 18, marginLeft: 6, marginTop: -2 },
  body: { color: colors.inkSoft },
});
