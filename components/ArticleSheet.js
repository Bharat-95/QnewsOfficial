// The full story in its own sheet, opened from "Read full story" on a feed page.
// It scrolls on its own, so reading a long story never fights the page swipe.
// iOS: native page sheet, swipe down to close. Android: full screen, back button closes.
import React from 'react';
import {
  View,
  Text,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconFeather from 'react-native-vector-icons/Feather';
import Like from './Like';
import ShareButton from './Share';
import Speak from './Speak';
import {
  colors,
  radius,
  fonts,
  fontFor,
  headlineSize,
  headlineLineHeight,
  bodySize,
  bodyLineHeight,
} from '../theme';

const IOS = Platform.OS === 'ios';

const ArticleSheet = ({
  visible,
  onClose,
  item,
  language,
  headline,
  body,
  label,
  byline,
  dateText,
  avatar,
}) => {
  const insets = useSafeAreaInsets();
  const te = language === 'te';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle={IOS ? 'pageSheet' : 'fullScreen'}
      statusBarTranslucent={!IOS}
      onRequestClose={onClose}
    >
      <View style={[styles.root, { paddingTop: IOS ? 0 : insets.top }]}>
        {IOS ? <View style={styles.grabber} /> : null}
        <View style={styles.topBar}>
          {label ? (
            <View style={styles.categoryChip}>
              <Text style={styles.categoryText} numberOfLines={1}>
                {label}
              </Text>
            </View>
          ) : (
            <View />
          )}
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={te ? 'మూసివేయి' : 'Close'}
          >
            <IconFeather name="x" size={20} color={colors.ink} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
          showsVerticalScrollIndicator={false}
        >
          {item.image ? (
            <View style={styles.imageBox}>
              <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} blurRadius={18} resizeMode="cover" />
              <View style={styles.imageDim} />
              <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} resizeMode="contain" />
            </View>
          ) : null}

          <View style={styles.content}>
            <Text
              style={[
                styles.headline,
                {
                  fontFamily: fontFor(language, 'headline'),
                  fontSize: headlineSize(language) + 2,
                  lineHeight: headlineLineHeight(language) + 2,
                },
              ]}
            >
              {headline}
            </Text>

            <View style={styles.metaRow}>
              {avatar}
              <View style={styles.metaText}>
                <Text style={styles.byline} numberOfLines={1}>
                  {byline}
                </Text>
                <Text style={styles.dateText} numberOfLines={1}>
                  {dateText}
                </Text>
              </View>
              <View style={styles.actions}>
                <Like newsId={item.newsId} initialLikes={item.likes} initialLikedBy={item.likedBy} />
                <Speak newsText={body} language={te ? 'te' : 'en'} />
                <ShareButton newsData={item} language={language} />
              </View>
            </View>

            <Text
              style={[
                styles.body,
                {
                  fontFamily: fontFor(language, 'body'),
                  fontSize: bodySize(language),
                  lineHeight: bodyLineHeight(language),
                },
              ]}
              selectable
            >
              {body}
            </Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

export default ArticleSheet;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  grabber: {
    alignSelf: 'center',
    width: 38,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.line,
    marginTop: 8,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  categoryChip: {
    maxWidth: '70%',
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  categoryText: { color: colors.white, fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 0.3 },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageBox: {
    marginHorizontal: 16,
    aspectRatio: 16 / 10,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.line,
  },
  imageDim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(28,25,23,0.18)' },
  content: { paddingHorizontal: 18, paddingTop: 16 },
  headline: { color: colors.ink, marginBottom: 12 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 12,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  metaText: { flex: 1, minWidth: 0 },
  byline: { color: colors.ink, fontFamily: fonts.semibold, fontSize: 13 },
  dateText: { color: colors.inkMuted, fontFamily: fonts.regular, fontSize: 11, marginTop: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', marginLeft: 6 },
  body: { color: colors.inkSoft },
});
