import styles from "./screen.module.css";

// A continuous "Sayron" signature. It stays along the right edge of the
// wallpaper when the résumé is open and expands over the skyline on minimize.
export function Signature() {
  return <div className={styles.signature} aria-hidden="true">
    <svg viewBox="0 0 456 161" fill="none" stroke="currentColor" strokeWidth="7"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M118 48C157 8 121 -2 69 20C34 35 3 61 38 70C73 79 127 80 115 99C98 126 8 144 9 120C9 110 31 98 57 98" />
      <path d="M171 79C170 57 137 76 128 100C114 137 166 88 177 70C165 94 154 131 192 94
               C203 81 207 70 210 69C204 83 186 125 217 99L248 67
               C235 103 212 158 187 154C167 150 221 121 246 101
               Q263 86 271 68Q254 121 262 107Q280 71 294 69Q291 88 315 74" />
      <path d="M328 71C311 64 285 119 312 110C332 104 345 67 330 70C317 73 334 104 365 69
               L349 111C360 96 392 59 396 70C398 78 369 118 400 108Q419 102 443 79" />
      <path d="M227 143C288 127 376 126 421 130" strokeWidth="3.6"/>
      <path d="M395 19Q396 38 417 40Q398 43 395 62Q393 43 374 40Q393 38 395 19Z" fill="currentColor" stroke="none"/>
      <path d="M421 14V27M414.5 20.5H427.5" strokeWidth="3"/>
    </svg>
    <span>Pabilando</span>
  </div>;
}
