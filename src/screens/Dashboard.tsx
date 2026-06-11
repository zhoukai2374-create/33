import { useMemo } from 'react';
import { Kicker } from '../components/common';
import { useStore } from '../store';
import { kickerStyle, theme } from '../theme';
import type { Word } from '../types';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 6) return '夜深了，';
  if (h < 12) return '早上好，';
  if (h < 18) return '下午好，';
  return '晚上好，';
}

export function DashboardScreen({
  onReview,
  onLearn,
  onGoBook,
}: {
  onReview: () => void;
  onLearn: () => void;
  onGoBook: () => void;
}) {
  const { counts, dayNumber, words } = useStore();
  const total = counts.memorized + counts.unmemorized + counts.mastered;
  const learnedPct = total
    ? Math.round(((counts.memorized + counts.mastered) / total) * 100)
    : 0;

  // 每日一词：按日期确定性轮换
  const wordOfDay = useMemo<Word | undefined>(() => {
    if (!words.length) return undefined;
    const d = new Date();
    const seed = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate();
    return words[seed % words.length];
  }, [words]);

  const weekday = new Date()
    .toLocaleDateString('en-US', { weekday: 'long' })
    .toUpperCase();

  return (
    <div style={{ padding: '28px 22px 24px' }}>
      {/* 头部 */}
      <div style={{ marginBottom: 28 }}>
        <Kicker style={{ fontSize: 12 }}>
          {weekday} · DAY {dayNumber}
        </Kicker>
        <div
          style={{
            fontFamily: theme.fontWord,
            fontSize: 34,
            fontWeight: theme.wordWeight,
            letterSpacing: theme.wordLetterSpacing,
            lineHeight: 1.1,
          }}
        >
          {greeting()}
          {' '}
          <span style={{ color: theme.textDim }}>慢慢来。</span>
        </div>
      </div>

      {/* 进度条 */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 10 }}>
        <span
          style={{
            fontFamily: theme.fontMono,
            fontSize: 36,
            fontWeight: 600,
            color: theme.text,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: -1,
          }}
        >
          {learnedPct}
          <span style={{ fontSize: 16, color: theme.textDim }}>%</span>
        </span>
        <span style={{ fontSize: 13, color: theme.textDim }}>词书学习进度</span>
      </div>
      <div
        style={{
          height: 6,
          background: theme.subtle,
          borderRadius: 4,
          marginBottom: 6,
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', height: '100%' }}>
          <div style={{ flex: counts.mastered, background: theme.greenDeep }} />
          <div style={{ flex: counts.memorized, background: theme.green }} />
          <div style={{ flex: counts.unmemorized, background: 'transparent' }} />
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          gap: 16,
          fontSize: 11,
          color: theme.textDim,
          fontFamily: theme.fontMono,
          marginBottom: 28,
        }}
      >
        <Legend dot={theme.greenDeep} label={`已斩 ${counts.mastered}`} />
        <Legend dot={theme.green} label={`已背 ${counts.memorized}`} />
        <Legend dot={theme.subtle2} label={`未背 ${counts.unmemorized}`} />
      </div>

      {/* 主操作卡片 */}
      <ActionCard
        accent={theme.green}
        kicker="今日复习"
        count={counts.memorized}
        unit="词"
        title={counts.memorized ? '开始复习' : '暂无待复习'}
        sub="斩 · 认识 · 模糊 · 忘记"
        onClick={onReview}
        disabled={!counts.memorized}
      />
      <div style={{ height: 12 }} />
      <ActionCard
        accent={theme.amber}
        kicker="新词学习"
        count={Math.min(counts.unmemorized, 10)}
        unit={`/ ${counts.unmemorized} 词`}
        title={counts.unmemorized ? '学习新词' : '词书已学完'}
        sub="斩 · 认识 · 不确定 · 不认识"
        onClick={onLearn}
        disabled={!counts.unmemorized}
      />

      {/* 每日一词 */}
      {wordOfDay && (
        <div style={{ marginTop: 28 }}>
          <Kicker style={{ marginBottom: 12 }}>每日一词</Kicker>
          <div
            onClick={onGoBook}
            style={{
              background: theme.card,
              border: theme.cardBorder,
              borderRadius: theme.radius,
              boxShadow: theme.cardShadow,
              padding: '16px 16px 18px',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                fontFamily: theme.fontWord,
                fontSize: 26,
                fontWeight: theme.wordWeight,
                letterSpacing: -0.3,
                marginBottom: 4,
              }}
            >
              {wordOfDay.word}
            </div>
            <div
              style={{
                fontSize: 13,
                color: theme.textDim,
                fontFamily: theme.fontMono,
                marginBottom: 8,
              }}
            >
              {wordOfDay.phonetic} · {wordOfDay.pos}
            </div>
            <div style={{ fontSize: 14, color: theme.textMed, lineHeight: 1.5 }}>
              {wordOfDay.meaning} — {wordOfDay.sentence_en}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Legend({ dot, label }: { dot: string; label: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span
        style={{
          width: 8,
          height: 8,
          background: dot,
          borderRadius: 1,
          display: 'inline-block',
        }}
      />
      {label}
    </span>
  );
}

function ActionCard({
  accent,
  kicker,
  count,
  unit,
  title,
  sub,
  onClick,
  disabled,
}: {
  accent: string;
  kicker: string;
  count: number;
  unit: string;
  title: string;
  sub: string;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={{
        width: '100%',
        textAlign: 'left',
        background: theme.card,
        border: theme.cardBorder,
        borderRadius: theme.radius,
        boxShadow: theme.cardShadow,
        padding: '18px 18px 20px',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        fontFamily: theme.fontMain,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        transition: 'transform .12s',
      }}
    >
      <div style={{ width: 4, alignSelf: 'stretch', background: accent, borderRadius: 2 }} />
      <div style={{ flex: 1 }}>
        <div style={{ ...kickerStyle, marginBottom: 4 }}>{kicker}</div>
        <div style={{ fontSize: 18, fontWeight: 600, color: theme.text, marginBottom: 4 }}>
          {title}
        </div>
        <div
          style={{
            fontSize: 12,
            color: theme.textDim,
            fontFamily: theme.fontMono,
            letterSpacing: 0.5,
          }}
        >
          {sub}
        </div>
      </div>
      <div
        style={{
          fontFamily: theme.fontMono,
          fontSize: 28,
          fontWeight: 600,
          color: theme.text,
          fontVariantNumeric: 'tabular-nums',
          letterSpacing: -0.5,
        }}
      >
        {count}
        <span style={{ fontSize: 12, color: theme.textDim, marginLeft: 4 }}>{unit}</span>
      </div>
    </button>
  );
}
