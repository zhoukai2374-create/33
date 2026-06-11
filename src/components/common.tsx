import type { CSSProperties, ReactNode } from 'react';
import { kickerStyle, theme } from '../theme';
import { speak } from '../tts';
import { SpeakerIcon } from './icons';

// 11px 大写等宽小标签
export function Kicker({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ ...kickerStyle, marginBottom: 8, ...style }}>{children}</div>;
}

// 带小标签的内容节（卡片正文 / 详情页通用）
export function Section({
  label,
  children,
  gap = 22,
}: {
  label: string;
  children: ReactNode;
  gap?: number;
}) {
  return (
    <div style={{ marginBottom: gap }}>
      <Kicker>{label}</Kicker>
      <div>{children}</div>
    </div>
  );
}

// 例句内高亮目标词：词干松匹配（databases / qualified / contemplating
// 都能命中各自词条），红色加粗
export function HighlightedSentence({ sentence, term }: { sentence: string; term: string }) {
  let stem = term.toLowerCase().replace(/(ed|ing|es|s|d)$/, '');
  if (stem.length > 4) stem = stem.replace(/(e|y)$/, ''); // 吃掉 -e/-y 以匹配 -ing/-ied 变形
  const re = new RegExp(`(${stem}\\w*)`, 'gi');
  const parts = sentence.split(re);
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase().startsWith(stem) ? (
          <span key={i} style={{ color: theme.red, fontWeight: 600 }}>
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

// 喇叭按钮：点击播放单词发音
export function SpeakerButton({ word }: { word: string }) {
  return (
    <button
      aria-label={`朗读 ${word}`}
      onClick={(e) => {
        e.stopPropagation();
        void speak(word);
      }}
      style={{
        background: 'transparent',
        border: 'none',
        padding: 4,
        cursor: 'pointer',
        color: theme.textMed,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <SpeakerIcon />
    </button>
  );
}
