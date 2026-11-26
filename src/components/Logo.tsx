export function BananaLogo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <path
        d="M95 22C82 19 64 26 48 42C32 58 23 78 26 92C28 100 37 104 49 101C72 95 97 71 102 45C105 32 102 24 95 22Z"
        fill="#FFC926"
      />
      <path
        d="M37 84L53 68L63 76L98 22"
        stroke="#1a1a17"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="37" cy="84" r="5" fill="#1a1a17" />
      <circle cx="98" cy="22" r="6" fill="#1a8a4a" />
    </svg>
  );
}
