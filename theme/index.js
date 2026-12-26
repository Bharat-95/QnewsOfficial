// Shared look for the QNews app: colours, fonts, spacing and small helpers.
// Matches the qnews.in website (brand orange, warm paper background, ink text).
import { Platform } from 'react-native';

export const colors = {
  brand: '#e5520b',
  brandDark: '#be3c0b',
  brandSoft: '#fff1e8',
  brandLine: '#fcd9c2',
  ink: '#1c1917',
  inkSoft: '#44403c',
  inkMuted: '#78716c',
  line: '#ece7e2',
  paper: '#fbf8f5',
  white: '#ffffff',
  danger: '#dc2626',
  success: '#047857',
};

export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };

export const shadow = Platform.select({
  ios: {
    shadowColor: '#1c1917',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  android: { elevation: 4 },
  default: {},
});

export const shadowStrong = Platform.select({
  ios: {
    shadowColor: '#1c1917',
    shadowOpacity: 0.16,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  android: { elevation: 10 },
  default: {},
});

export const fonts = {
  regular: 'Poppins-Regular',
  medium: 'Poppins-Medium',
  semibold: 'Poppins-SemiBold',
  bold: 'Poppins-Bold',
};

export const fontFor = (lang, type) => {
  if (lang === 'te') {
    if (type === 'headline') return Platform.OS === 'ios' ? 'Ramaraja' : 'Ramaraja-Regular';
    return Platform.OS === 'ios' ? 'Mandali' : 'Mandali-Regular';
  }
  return type === 'headline' ? fonts.semibold : fonts.regular;
};

export const headlineSize = lang =>
  Platform.OS === 'ios' ? (lang === 'te' ? 23 : 19) : lang === 'te' ? 21 : 17;
export const headlineLineHeight = lang =>
  Platform.OS === 'ios' ? (lang === 'te' ? 34 : 27) : lang === 'te' ? 30 : 25;
export const bodySize = lang =>
  Platform.OS === 'ios' ? (lang === 'te' ? 19 : 16) : lang === 'te' ? 17 : 15;
export const bodyLineHeight = lang =>
  Platform.OS === 'ios' ? (lang === 'te' ? 31 : 26) : lang === 'te' ? 28 : 24;

// Categories as the website stores them, with older names still in the data.
export const CATEGORIES = [
  { value: 'Hyderabad', en: 'Hyderabad', te: 'హైదరాబాద్', icon: 'map-pin', aliases: ['హైదరాబాద్'] },
  { value: 'Telangana', en: 'Telangana', te: 'తెలంగాణ', icon: 'flag', aliases: ['తెలంగాణ'] },
  { value: 'India', en: 'India', te: 'భారతదేశం', icon: 'flag', aliases: ['భారతదేశం', 'ఇండియా'] },
  { value: 'World', en: 'World', te: 'ప్రపంచం', icon: 'globe', aliases: ['ప్రపంచం'] },
  { value: 'Political', en: 'Politics', te: 'రాజకీయ', icon: 'mic', aliases: ['Politics', 'రాజకీయ', 'రాజకీయాలు'] },
  { value: 'Business', en: 'Business', te: 'బిజినెస్', icon: 'briefcase', aliases: ['బిజినెస్'] },
  { value: 'Health', en: 'Health', te: 'హెల్త్', icon: 'heart', aliases: ['హెల్త్', 'హెల్త్‌', 'ఆరోగ్యం'] },
  { value: 'Sports', en: 'Sports', te: 'క్రీడలు', icon: 'activity', aliases: ['క్రీడలు'] },
  { value: 'Film', en: 'Film', te: 'సినిమా', icon: 'film', aliases: ['సినిమా'] },
  { value: 'Others', en: 'Others', te: 'ఇతరులు', icon: 'grid', aliases: ['ఇతరులు', 'ఇతర'] },
];

const norm = v => String(v || '').trim().toLowerCase();

export const findCategory = value => {
  const v = norm(value);
  return CATEGORIES.find(c => norm(c.value) === v || c.aliases.some(a => norm(a) === v));
};

export const categoryLabel = (value, lang) => {
  const c = findCategory(value);
  if (!c) return value || '';
  return lang === 'te' ? c.te : c.en;
};

export const matchesCategory = (newsCategory, wanted) => {
  const c = findCategory(wanted);
  if (!c) return norm(newsCategory) === norm(wanted);
  const n = norm(newsCategory);
  return n === norm(c.value) || c.aliases.some(a => norm(a) === n);
};

export const stripHtml = html => {
  if (!html || typeof html !== 'string') return '';
  return html
    .replace(/<\/(p|div|h[1-6]|li)>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[^>]+(>|$)/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\u00a0/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

export const formatDateTime = value => {
  const d = new Date(value);
  if (isNaN(d)) return '';
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${date} · ${time}`;
};

export const timeAgo = (value, lang) => {
  const d = new Date(value);
  if (isNaN(d)) return '';
  const mins = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
  const te = lang === 'te';
  if (mins < 1) return te ? 'ఇప్పుడే' : 'Just now';
  if (mins < 60) return te ? `${mins} ని. క్రితం` : `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return te ? `${hrs} గం. క్రితం` : `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return te ? `${days} రో. క్రితం` : `${days}d ago`;
  return formatDateTime(value).split(' · ')[0];
};

// Reporter shown on a story: the staff snapshot when present, else the old name field.
export const reporterOf = item => {
  const r = item && item.reporter && typeof item.reporter === 'object' ? item.reporter : null;
  return {
    nameEn: (r && r.nameEn) || (item && item.employeeId) || '',
    nameTe: (r && r.nameTe) || '',
    area: (r && r.area) || '',
    photo: (r && r.photo) || '',
  };
};
