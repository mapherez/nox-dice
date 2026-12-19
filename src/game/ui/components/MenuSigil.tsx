// Square brass bezel. The leather underneath is cropped independently of the rim.
export function MenuSigil() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="menu-brass" x2="0.35" y2="1">
          <stop stopColor="#f1c282" />
          <stop offset=".2" stopColor="#a06736" />
          <stop offset=".5" stopColor="#57301a" />
          <stop offset=".8" stopColor="#d79e60" />
          <stop offset="1" stopColor="#75401d" />
        </linearGradient>
        <linearGradient id="menu-gold" x2="0" y2="1">
          <stop stopColor="#fff4c9" />
          <stop offset=".65" stopColor="#efc587" />
          <stop offset="1" stopColor="#b47e45" />
        </linearGradient>
        <path id="menu-rim" d="M12 3H48L57 12V48L48 57H12L3 48V12Z" />
        <path
          id="menu-bar"
          d="M15 0l3-2h24l3 2-3 2H18Z"
          fill="url(#menu-gold)"
          stroke="#341808"
          strokeWidth=".8"
        />
      </defs>
      <g fill="none" strokeLinejoin="round">
        <use href="#menu-rim" stroke="#1b0e08" strokeWidth="5" />
        <use href="#menu-rim" stroke="url(#menu-brass)" strokeWidth="2.8" />
        <use href="#menu-rim" stroke="#351c0f" strokeWidth=".9" />
        <path d="M14 7H46L53 14V46L46 53H14L7 46V14Z" stroke="url(#menu-brass)" />
      </g>
      <path d="M30 4l4 3-4 3-4-3ZM30 50l4 3-4 3-4-3Z" fill="url(#menu-brass)" stroke="#3b1e0e" />
      <use href="#menu-bar" y="21" />
      <use href="#menu-bar" y="30" />
      <use href="#menu-bar" y="39" />
    </svg>
  );
}
