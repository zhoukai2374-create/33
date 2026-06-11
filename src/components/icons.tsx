// 内联 SVG 图标 — 形状取自设计原型（back chevron / speaker / nav / ⋯）

export function BackIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="M13 5l-6 6 6 6" />
    </svg>
  );
}

export function SpeakerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
      <path d="M3 6.5h2.5l3-2.5v10l-3-2.5H3v-5z" />
      <path
        d="M11 5.5c1.2 1 1.8 2.2 1.8 3.5s-.6 2.5-1.8 3.5"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DotsIcon() {
  return (
    <svg width="18" height="4" viewBox="0 0 18 4" fill="currentColor">
      <circle cx="2" cy="2" r="1.5" />
      <circle cx="9" cy="2" r="1.5" />
      <circle cx="16" cy="2" r="1.5" />
    </svg>
  );
}

export function NavIcon({ kind, on, stroke }: { kind: 'home' | 'book' | 'chart'; on: boolean; stroke: string }) {
  const w = 20;
  const sw = on ? 1.8 : 1.5;
  if (kind === 'home') {
    return (
      <svg width={w} height={w} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round">
        <path d="M3 11l9-8 9 8v9a2 2 0 01-2 2h-3v-7H8v7H5a2 2 0 01-2-2v-9z" />
      </svg>
    );
  }
  if (kind === 'book') {
    return (
      <svg width={w} height={w} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round">
        <path d="M4 4h11a3 3 0 013 3v14H7a3 3 0 01-3-3V4z" />
        <path d="M4 18a3 3 0 013-3h11" />
      </svg>
    );
  }
  return (
    <svg width={w} height={w} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round">
      <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
    </svg>
  );
}
