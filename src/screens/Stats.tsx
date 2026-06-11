import { useMemo } from 'react';
import { Kicker } from '../components/common';
import { useStore } from '../store';
import { daysBetween, todayKey } from '../storage';
import { hexToRgb, theme } from '../theme';
import type { DayActivity } from '../types';

// 统计 — 三池计数 / 9 周热力图 / 近期学习列表，全部由真实活动日志驱动。

const EMPTY_DAY: DayActivity = { new: 0, rev: 0, mast: 0 };

function dayTotal(a: DayActivity): number {
  return a.new + a.rev + a.mast;
}

export function StatsScreen() {
  const { counts, activity } = useStore();

  // 连续坚持天数：从今天（或昨天）向前数有活动的连续天数
  const streak = useMemo(() => {
    const today = todayKey();
    let cursor = new Date();
    if (!activity[today] || dayTotal(activity[today]) === 0) {
      cursor.setDate(cursor.getDate() - 1);
    }
    let n = 0;
    for (;;) {
      const key = todayKey(cursor);
      if (activity[key] && dayTotal(activity[key]) > 0) {
        n += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else break;
    }
    return Math.max(n, dayTotal(activity[today] ?? EMPTY_DAY) > 0 ? 1 : 0);
  }, [activity]);

  // 近 9 周（63 天）热力值，最旧的一周在最左列
  const heat = useMemo(() => {
    const days: number[] = [];
    const cursor = new Date();
    for (let i = 0; i < 63; i++) {
      days.unshift(dayTotal(activity[todayKey(cursor)] ?? EMPTY_DAY));
      cursor.setDate(cursor.getDate() - 1);
    }
    return days;
  }, [activity]);
  const heatMax = Math.max(...heat, 1);

  // 近期列表：最近 7 个有记录的日子（含今日，即使为 0 也显示）
  const recent = useMemo(() => {
    const today = todayKey();
    const keys = Object.keys(activity)
      .filter((k) => dayTotal(activity[k]) > 0 || k === today)
      .sort()
      .reverse()
      .slice(0, 7);
    if (!keys.includes(today)) keys.unshift(today);
    return keys.map((k) => {
      const diff = daysBetween(k, today);
      const label =
        diff === 0 ? '今日' : diff === 1 ? '昨日' : `${Number(k.slice(5, 7))}月${Number(k.slice(8, 10))}`;
      return { label, ...(activity[k] ?? EMPTY_DAY) };
    });
  }, [activity]);

  return (
    <div style={{ padding: '24px 22px 28px' }}>
      <Kicker>STATS · 学习统计</Kicker>
      <div
        style={{
          fontFamily: theme.fontWord,
          fontSize: 28,
          fontWeight: theme.wordWeight,
          letterSpacing: theme.wordLetterSpacing,
          marginBottom: 22,
        }}
      >
        坚持 <span style={{ fontFamily: theme.fontMono }}>{streak}</span> 天
      </div>

      {/* 三池计数 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 10,
          marginBottom: 28,
        }}
      >
        {[
          { label: '已斩', value: counts.mastered, color: theme.greenDeep },
          { label: '已背', value: counts.memorized, color: theme.green },
          { label: '未背', value: counts.unmemorized, color: theme.textMed },
        ].map((b) => (
          <div
            key={b.label}
            style={{
              background: theme.card,
              border: theme.cardBorder,
              boxShadow: theme.cardShadow,
              padding: '14px 14px 16px',
              borderRadius: theme.radius,
            }}
          >
            <div
              style={{
                fontFamily: theme.fontMono,
                fontSize: 28,
                fontWeight: 600,
                color: b.color,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: -0.5,
              }}
            >
              {b.value}
            </div>
            <div style={{ fontSize: 12, color: theme.textDim, marginTop: 2 }}>{b.label}</div>
          </div>
        ))}
      </div>

      {/* 热力图 */}
      <div style={{ marginBottom: 28 }}>
        <Kicker style={{ marginBottom: 12 }}>近 9 周 · ACTIVITY</Kicker>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: 4 }}>
          {Array.from({ length: 63 }, (_, idx) => {
            // 网格按行排布；第 w 列是第 w 周，第 d 行是周内第 d 天
            const w = idx % 9;
            const d = (idx / 9) | 0;
            const v = heat[w * 7 + d];
            const a = v / heatMax;
            return (
              <div
                key={idx}
                style={{
                  aspectRatio: '1',
                  borderRadius: 2,
                  background:
                    v === 0 ? theme.subtle : `rgba(${hexToRgb(theme.green)}, ${0.25 + a * 0.75})`,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* 近期学习 */}
      <div>
        <Kicker>近期学习</Kicker>
        {recent.map((row, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px 0',
              borderTop: i === 0 ? `1px solid ${theme.border}` : 'none',
              borderBottom: `1px solid ${theme.subtle2}`,
              gap: 16,
            }}
          >
            <div style={{ fontSize: 14, flex: 1 }}>{row.label}</div>
            <Pill color={theme.amber} n={row.new} label="新" />
            <Pill color={theme.green} n={row.rev} label="复" />
            <Pill color={theme.greenDeep} n={row.mast} label="斩" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Pill({ color, n, label }: { color: string; n: number; label: string }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: 4,
        fontFamily: theme.fontMono,
        fontSize: 13,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <span style={{ color, fontWeight: 600 }}>{n}</span>
      <span style={{ color: theme.textFaint, fontSize: 11 }}>{label}</span>
    </div>
  );
}
