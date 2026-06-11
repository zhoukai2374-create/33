// 方向 B「纸感」设计令牌 — 唯一主题（设计稿定稿为 light-only）

export const theme = {
  bg: '#f7f3eb',
  card: '#fdfaf3',
  subtle: '#efe9dc',
  subtle2: '#e5dec8',
  border: '#e0d6c0',
  borderStrong: '#c9bd9f',
  text: '#241f17',
  textMed: '#5a5043',
  textDim: '#8a7c66',
  textFaint: '#b0a387',
  accent: '#7c2d12',
  accentSoft: '#e9dcc7',
  green: '#5d8c52',
  greenDeep: '#3d6a36',
  amber: '#b8862c',
  red: '#b34a3a',
  fontMain: '"Inter", -apple-system, "PingFang SC", system-ui, sans-serif',
  fontWord: '"Newsreader", "Source Serif Pro", "Times New Roman", Georgia, serif',
  fontMono: '"IBM Plex Mono", ui-monospace, monospace',
  radius: 4,
  radiusBtn: 3,
  cardShadow: '0 1px 0 rgba(60,40,20,.04)',
  cardBorder: '1px solid #e0d6c0',
  wordWeight: 500,
  wordSize: 60,
  wordLetterSpacing: -0.8,
} as const;

// 11px 大写等宽小标签的公共样式（节标题、kicker）
export const kickerStyle: React.CSSProperties = {
  fontSize: 11,
  letterSpacing: 2,
  color: theme.textFaint,
  fontFamily: theme.fontMono,
  textTransform: 'uppercase',
};

export function hexToRgb(hex: string): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}
