import { Kicker, HighlightedSentence, SpeakerButton } from '../components/common';
import { BackIcon } from '../components/icons';
import { useStore } from '../store';
import { theme } from '../theme';
import type { WordStatus } from '../types';

// 单词详情 — 从单词书行或卡片「详情 →」进入；底部分段控件可手动移池。

const STATUS_LABEL: Record<WordStatus, string> = {
  memorized: '已背',
  unmemorized: '未背',
  mastered: '已斩',
};

export function DetailScreen({ wordId, onBack }: { wordId: number; onBack: () => void }) {
  const { words, setStatus } = useStore();
  const word = words.find((w) => w.id === wordId);
  if (!word) return null;

  const statusColor: Record<WordStatus, string> = {
    memorized: theme.green,
    unmemorized: theme.textDim,
    mastered: theme.greenDeep,
  };
  const statuses: { key: WordStatus; label: string; color: string }[] = [
    { key: 'unmemorized', label: '未背', color: theme.textMed },
    { key: 'memorized', label: '已背', color: theme.green },
    { key: 'mastered', label: '已斩', color: theme.greenDeep },
  ];

  return (
    <div style={{ paddingBottom: 'calc(40px + env(safe-area-inset-bottom))' }}>
      {/* 顶栏 */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '14px 16px' }}>
        <button
          onClick={onBack}
          aria-label="返回"
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: theme.textMed,
            padding: 4,
            display: 'flex',
          }}
        >
          <BackIcon />
        </button>
        <div style={{ flex: 1 }} />
        <span
          style={{
            fontSize: 11,
            letterSpacing: 1.5,
            fontFamily: theme.fontMono,
            textTransform: 'uppercase',
            color: statusColor[word.status],
            padding: '4px 8px',
            border: `1px solid ${statusColor[word.status]}`,
            borderRadius: theme.radiusBtn,
          }}
        >
          {STATUS_LABEL[word.status]}
        </span>
      </div>

      {/* 主词 */}
      <div style={{ padding: '24px 22px 12px' }}>
        <div
          style={{
            fontFamily: theme.fontWord,
            fontSize: theme.wordSize,
            fontWeight: theme.wordWeight,
            letterSpacing: theme.wordLetterSpacing,
            lineHeight: 1.05,
            marginBottom: 12,
            wordBreak: 'break-word',
          }}
        >
          {word.word}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontFamily: theme.fontMono, fontSize: 16, color: theme.textDim }}>
            {word.phonetic}
          </span>
          <SpeakerButton word={word.word} />
        </div>
      </div>

      {/* 内容节 */}
      <div style={{ padding: '0 22px' }}>
        <DetailSection label="释义">
          <div style={{ fontSize: 17 }}>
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
            {word.meaning}
          </div>
        </DetailSection>
        <DetailSection label="词典释义">
          <div style={{ fontSize: 14, color: theme.textMed, lineHeight: 1.65 }}>{word.dict}</div>
        </DetailSection>
        <DetailSection label="考研例句">
          <div
            style={{
              fontSize: 16,
              lineHeight: 1.55,
              marginBottom: 6,
              fontFamily: theme.fontWord,
            }}
          >
            <HighlightedSentence sentence={word.sentence_en} term={word.word} />
          </div>
          <div style={{ fontSize: 13, color: theme.textMed, lineHeight: 1.55 }}>
            {word.sentence_zh}
          </div>
        </DetailSection>
        <DetailSection label="助记 · 词根词缀">
          <div style={{ fontSize: 14, color: theme.textMed, lineHeight: 1.65 }}>
            {word.mnemonic}
          </div>
        </DetailSection>
        <DetailSection label="真题频次">
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 10,
              fontFamily: theme.fontMono,
            }}
          >
            <span style={{ fontSize: 32, fontWeight: 600, color: theme.text }}>{word.freq}</span>
            <span style={{ fontSize: 13, color: theme.textDim }}>次 / 历年真题</span>
          </div>
        </DetailSection>

        {/* 状态分段控件 */}
        <DetailSection label="调整状态">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {statuses.map((s) => {
              const on = word.status === s.key;
              return (
                <button
                  key={s.key}
                  onClick={() => setStatus(word.id, s.key)}
                  disabled={on}
                  style={{
                    background: on ? s.color : 'transparent',
                    color: on ? '#fff' : theme.textMed,
                    border: `1px solid ${theme.border}`,
                    padding: '11px 0',
                    fontSize: 14,
                    fontWeight: on ? 600 : 500,
                    fontFamily: theme.fontMain,
                    cursor: on ? 'default' : 'pointer',
                    borderRadius: theme.radiusBtn,
                    transition: 'background .15s, color .15s',
                  }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: 12, color: theme.textFaint, marginTop: 8, lineHeight: 1.5 }}>
            {word.status === 'mastered'
              ? '已斩的单词不会出现在复习和新词中。可随时移回。'
              : '“已斩”表示完全掌握，将不再出现于未来复习。'}
          </div>
        </DetailSection>
      </div>
    </div>
  );
}

function DetailSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 22 }}>
      <Kicker>{label}</Kicker>
      {children}
    </div>
  );
}
