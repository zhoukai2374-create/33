import { useEffect, useRef, useState } from 'react';
import { Kicker, HighlightedSentence, Section, SpeakerButton } from '../components/common';
import { BackIcon } from '../components/icons';
import { useStore } from '../store';
import { kickerStyle, theme } from '../theme';
import type { Rating, SessionMode, Word } from '../types';

// 卡片流 — 复习 / 新学共用。点卡片揭示释义，四色按钮评分进入下一张。

const REVIEW_BUTTONS: { key: Rating; label: string; color: string }[] = [
  { key: 'master', label: '斩', color: theme.greenDeep },
  { key: 'know', label: '认识', color: theme.green },
  { key: 'fuzzy', label: '模糊', color: theme.amber },
  { key: 'forget', label: '忘记', color: theme.red },
];

const LEARN_BUTTONS: { key: Rating; label: string; color: string }[] = [
  { key: 'master', label: '斩', color: theme.greenDeep },
  { key: 'know', label: '认识', color: theme.green },
  { key: 'unsure', label: '不确定', color: theme.amber },
  { key: 'nope', label: '不认识', color: theme.red },
];

export function SessionScreen({
  mode,
  queue,
  onExit,
  onOpenDetail,
}: {
  mode: SessionMode;
  queue: number[];
  onExit: () => void;
  onOpenDetail: (id: number) => void;
}) {
  const { words, recordRating } = useStore();
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  const wordId = queue[pos];
  const word = wordId != null ? words.find((w) => w.id === wordId) : undefined;
  const total = queue.length;

  useEffect(() => {
    setRevealed(false);
    bodyRef.current?.scrollTo({ top: 0 });
  }, [pos]);

  if (!word) {
    return <SessionComplete mode={mode} onExit={onExit} />;
  }

  const buttons = mode === 'review' ? REVIEW_BUTTONS : LEARN_BUTTONS;

  const handle = (rating: Rating) => {
    recordRating(word.id, mode, rating);
    setPos((p) => p + 1);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: theme.bg,
        color: theme.text,
        fontFamily: theme.fontMain,
      }}
    >
      {/* 顶栏：返回 + 进度 + 计数 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '14px 16px 10px',
          gap: 14,
        }}
      >
        <button
          onClick={onExit}
          aria-label="退出"
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: theme.textMed,
            padding: 4,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <BackIcon />
        </button>
        <div style={{ flex: 1 }}>
          <div
            style={{
              height: 4,
              background: theme.subtle,
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${(pos / total) * 100}%`,
                background: theme.text,
                transition: 'width .25s ease',
              }}
            />
          </div>
        </div>
        <div
          style={{
            fontSize: 13,
            color: theme.textDim,
            fontFamily: theme.fontMono,
            fontVariantNumeric: 'tabular-nums',
            minWidth: 44,
            textAlign: 'right',
          }}
        >
          {pos + 1}/{total}
        </div>
      </div>

      {/* 卡片正文 — 可点击揭示 */}
      <div
        ref={bodyRef}
        onClick={() => !revealed && setRevealed(true)}
        style={{
          flex: 1,
          overflowY: 'auto',
          cursor: revealed ? 'default' : 'pointer',
          padding: '0 22px',
        }}
      >
        <CardBody
          word={word}
          revealed={revealed}
          mode={mode}
          onOpenDetail={() => onOpenDetail(word.id)}
        />
      </div>

      {/* 底部操作区 */}
      <div
        style={{
          padding: '12px 16px calc(18px + env(safe-area-inset-bottom))',
          background: theme.bg,
        }}
      >
        {revealed ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {buttons.map((b) => (
              <button
                key={b.key}
                onClick={() => handle(b.key)}
                style={{
                  background: b.color,
                  color: '#fff',
                  border: 'none',
                  padding: '16px 0',
                  fontSize: 16,
                  fontWeight: 600,
                  letterSpacing: 0.5,
                  fontFamily: theme.fontMain,
                  cursor: 'pointer',
                  borderRadius: theme.radiusBtn,
                  transition: 'filter .12s, transform .08s',
                }}
                onPointerDown={(e) => {
                  e.currentTarget.style.transform = 'translateY(1px)';
                }}
                onPointerUp={(e) => {
                  e.currentTarget.style.transform = '';
                }}
                onPointerLeave={(e) => {
                  e.currentTarget.style.transform = '';
                }}
              >
                {b.label}
              </button>
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '20px 0 24px',
              color: theme.textFaint,
              fontSize: 13,
              letterSpacing: 0.5,
              fontFamily: theme.fontMono,
            }}
          >
            点击查看释义
          </div>
        )}
      </div>
    </div>
  );
}

function CardBody({
  word,
  revealed,
  mode,
  onOpenDetail,
}: {
  word: Word;
  revealed: boolean;
  mode: SessionMode;
  onOpenDetail: () => void;
}) {
  return (
    <div style={{ paddingTop: 36, paddingBottom: 24 }}>
      <Kicker style={{ marginBottom: 18 }}>
        {mode === 'review' ? '复习 · REVIEW' : '新学 · LEARN'}
      </Kicker>

      <div
        style={{
          fontFamily: theme.fontWord,
          fontSize: theme.wordSize,
          fontWeight: theme.wordWeight,
          letterSpacing: theme.wordLetterSpacing,
          color: theme.text,
          lineHeight: 1.05,
          marginBottom: 14,
          wordBreak: 'break-word',
        }}
      >
        {word.word}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: revealed ? 28 : 0,
        }}
      >
        <span style={{ fontFamily: theme.fontMono, fontSize: 15, color: theme.textDim }}>
          {word.phonetic}
        </span>
        <SpeakerButton word={word.word} />
      </div>

      {revealed && (
        <div style={{ animation: 'cs-fade .22s ease forwards' }}>
          <Section label="释义">
            <span
              style={{
                fontFamily: theme.fontMono,
                fontSize: 13,
                color: theme.textDim,
                marginRight: 8,
              }}
            >
              {word.pos}
            </span>
            <span style={{ fontSize: 19, color: theme.text, fontWeight: 500 }}>
              {word.meaning}
            </span>
          </Section>

          <Section label="考研例句">
            <div
              style={{
                fontSize: 16,
                lineHeight: 1.55,
                color: theme.text,
                fontFamily: theme.fontWord,
                marginBottom: 8,
              }}
            >
              <HighlightedSentence sentence={word.sentence_en} term={word.word} />
            </div>
            <div style={{ fontSize: 14, color: theme.textMed, lineHeight: 1.55 }}>
              {word.sentence_zh}
            </div>
          </Section>

          <Section label="助记 · 词根">
            <div style={{ fontSize: 14, color: theme.textMed, lineHeight: 1.6 }}>
              {word.mnemonic}
            </div>
          </Section>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              marginTop: 20,
              paddingTop: 16,
              borderTop: `1px dashed ${theme.border}`,
            }}
          >
            <div style={{ ...kickerStyle, letterSpacing: 1.5 }}>真题</div>
            <div
              style={{
                fontSize: 13,
                color: theme.textMed,
                fontFamily: theme.fontMono,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              历年出现 <span style={{ color: theme.text, fontWeight: 600 }}>{word.freq}</span> 次
            </div>
            <div style={{ flex: 1 }} />
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetail();
              }}
              style={{
                background: 'transparent',
                border: `1px solid ${theme.border}`,
                color: theme.textMed,
                padding: '4px 10px',
                fontSize: 12,
                borderRadius: theme.radiusBtn,
                cursor: 'pointer',
                fontFamily: theme.fontMain,
              }}
            >
              详情 →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SessionComplete({ mode, onExit }: { mode: SessionMode; onExit: () => void }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: theme.bg,
        color: theme.text,
        fontFamily: theme.fontMain,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
        textAlign: 'center',
      }}
    >
      <Kicker style={{ marginBottom: 18 }}>SESSION COMPLETE</Kicker>
      <div
        style={{
          fontFamily: theme.fontWord,
          fontSize: 36,
          fontWeight: theme.wordWeight,
          letterSpacing: theme.wordLetterSpacing,
          marginBottom: 14,
        }}
      >
        {mode === 'review' ? '复习完成' : '新词学完'}
      </div>
      <div
        style={{
          fontSize: 14,
          color: theme.textMed,
          lineHeight: 1.6,
          marginBottom: 36,
          maxWidth: 280,
        }}
      >
        本组单词已处理完毕。回到首页继续下一轮，或查看单词书复盘。
      </div>
      <button
        onClick={onExit}
        style={{
          background: theme.text,
          color: theme.bg,
          border: 'none',
          padding: '12px 28px',
          fontSize: 15,
          fontWeight: 500,
          borderRadius: theme.radiusBtn,
          cursor: 'pointer',
          fontFamily: theme.fontMain,
        }}
      >
        返回首页
      </button>
    </div>
  );
}
