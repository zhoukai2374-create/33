import { useEffect, useState } from 'react';
import { Kicker } from '../components/common';
import { DotsIcon } from '../components/icons';
import { useStore } from '../store';
import { theme } from '../theme';
import type { Word, WordStatus } from '../types';

// 单词书 — 已背 / 未背 / 已斩 三池列表，行内 ⋯ 菜单可手动移池。

const EMPTY_HINT: Record<WordStatus, string> = {
  mastered: '尚未斩词。复习中点击「斩」可移入此区。',
  unmemorized: '本词书已全部学过。',
  memorized: '暂无已背单词。',
};

export function WordbookScreen({
  tab,
  setTab,
  onOpen,
}: {
  tab: WordStatus;
  setTab: (t: WordStatus) => void;
  onOpen: (id: number) => void;
}) {
  const { words, counts, setStatus } = useStore();
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const tabs: { key: WordStatus; label: string; count: number; color: string }[] = [
    { key: 'memorized', label: '已背', count: counts.memorized, color: theme.green },
    { key: 'unmemorized', label: '未背', count: counts.unmemorized, color: theme.textDim },
    { key: 'mastered', label: '已斩', count: counts.mastered, color: theme.greenDeep },
  ];
  const list = words.filter((w) => w.status === tab);

  // 点击菜单外任意处关闭
  useEffect(() => {
    if (openMenuId == null) return;
    const off = (e: PointerEvent) => {
      const el = e.target as Element | null;
      if (!el?.closest('[data-wb-menu]')) setOpenMenuId(null);
    };
    document.addEventListener('pointerdown', off, true);
    return () => document.removeEventListener('pointerdown', off, true);
  }, [openMenuId]);

  return (
    <div>
      {/* 标题 */}
      <div style={{ padding: '24px 22px 14px' }}>
        <Kicker>WORDBOOK · 词书</Kicker>
        <div
          style={{
            fontFamily: theme.fontWord,
            fontSize: 28,
            fontWeight: theme.wordWeight,
            letterSpacing: theme.wordLetterSpacing,
          }}
        >
          考研核心 5500
        </div>
      </div>

      {/* 吸顶 Tab */}
      <div
        style={{
          display: 'flex',
          borderBottom: `1px solid ${theme.border}`,
          padding: '0 14px',
          position: 'sticky',
          top: 0,
          background: theme.bg,
          zIndex: 1,
        }}
      >
        {tabs.map((t) => {
          const on = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '12px 12px 14px',
                fontFamily: theme.fontMain,
                color: on ? theme.text : theme.textDim,
                position: 'relative',
                display: 'flex',
                alignItems: 'baseline',
                gap: 6,
              }}
            >
              <span style={{ fontSize: 15, fontWeight: on ? 600 : 400 }}>{t.label}</span>
              <span
                style={{
                  fontFamily: theme.fontMono,
                  fontSize: 12,
                  color: on ? t.color : theme.textFaint,
                }}
              >
                {t.count}
              </span>
              {on && (
                <span
                  style={{
                    position: 'absolute',
                    left: 8,
                    right: 8,
                    bottom: -1,
                    height: 2,
                    background: theme.text,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 列表 */}
      <div style={{ padding: '4px 0 24px' }}>
        {list.length === 0 ? (
          <div
            style={{
              padding: '40px 22px',
              textAlign: 'center',
              color: theme.textFaint,
              fontSize: 13,
            }}
          >
            {EMPTY_HINT[tab]}
          </div>
        ) : (
          list.map((w) => (
            <WordbookRow
              key={w.id}
              word={w}
              tab={tab}
              onOpen={() => onOpen(w.id)}
              menuOpen={openMenuId === w.id}
              onToggleMenu={() => setOpenMenuId(openMenuId === w.id ? null : w.id)}
              onSetStatus={(next) => {
                setStatus(w.id, next);
                setOpenMenuId(null);
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}

// 行 + ⋯ 菜单：菜单项只列出另外两个池（移至 / 移回）
function WordbookRow({
  word: w,
  tab,
  onOpen,
  menuOpen,
  onToggleMenu,
  onSetStatus,
}: {
  word: Word;
  tab: WordStatus;
  onOpen: () => void;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onSetStatus: (next: WordStatus) => void;
}) {
  const others: { key: WordStatus; label: string; color: string }[] =
    tab === 'mastered'
      ? [
          { key: 'memorized', label: '移回已背', color: theme.green },
          { key: 'unmemorized', label: '移回未背', color: theme.textMed },
        ]
      : tab === 'memorized'
        ? [
            { key: 'mastered', label: '移至已斩', color: theme.greenDeep },
            { key: 'unmemorized', label: '移至未背', color: theme.textMed },
          ]
        : [
            { key: 'mastered', label: '移至已斩', color: theme.greenDeep },
            { key: 'memorized', label: '移至已背', color: theme.green },
          ];

  return (
    <div
      data-wb-menu
      style={{
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        borderBottom: `1px solid ${theme.subtle2}`,
        position: 'relative',
        background: menuOpen ? theme.subtle : 'transparent',
        transition: 'background .12s',
      }}
    >
      <button
        onClick={onOpen}
        style={{
          display: 'flex',
          alignItems: 'center',
          flex: 1,
          minWidth: 0,
          gap: 14,
          padding: '12px 0 12px 22px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          fontFamily: theme.fontMain,
          textAlign: 'left',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontFamily: theme.fontWord,
              fontSize: 20,
              fontWeight: theme.wordWeight,
              letterSpacing: -0.3,
              color: theme.text,
              marginBottom: 2,
            }}
          >
            {w.word}
          </div>
          <div
            style={{
              fontSize: 13,
              color: theme.textDim,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            <span style={{ fontFamily: theme.fontMono, marginRight: 6 }}>{w.pos}</span>
            {w.meaning}
          </div>
        </div>
        <div
          style={{
            fontFamily: theme.fontMono,
            fontSize: 11,
            color: theme.textFaint,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {w.phonetic}
        </div>
      </button>

      {/* ⋯ 触发器 */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleMenu();
        }}
        aria-label="更多"
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: '14px 18px 14px 12px',
          color: menuOpen ? theme.text : theme.textFaint,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <DotsIcon />
      </button>

      {/* 弹出菜单 */}
      {menuOpen && (
        <div
          data-wb-menu
          style={{
            position: 'absolute',
            top: 'calc(100% - 4px)',
            right: 14,
            zIndex: 4,
            background: theme.card,
            border: `1px solid ${theme.border}`,
            borderRadius: theme.radius,
            minWidth: 160,
            boxShadow: '0 10px 28px rgba(40,30,20,.12), 0 0 0 1px rgba(0,0,0,.02)',
            padding: 4,
            fontFamily: theme.fontMain,
            animation: 'wb-pop .14s ease',
          }}
        >
          {others.map((o) => (
            <button
              key={o.key}
              onClick={() => onSetStatus(o.key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                padding: '9px 12px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontFamily: theme.fontMain,
                textAlign: 'left',
                fontSize: 14,
                color: theme.text,
                borderRadius: theme.radius - 1,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  background: o.color,
                  borderRadius: 2,
                  display: 'inline-block',
                }}
              />
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
