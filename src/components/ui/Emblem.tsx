/** Emblem bulat "VELVET DOUGH" berwarna emas #F4C382 untuk tirai Box-Fold. */
export function Emblem({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Velvet Dough">
      <defs>
        <path id="emblem-circle" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0" />
      </defs>
      <circle cx="100" cy="100" r="96" fill="#1E120C" stroke="#F4C382" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="58" fill="none" stroke="#F4C382" strokeWidth="1.2" opacity="0.6" />
      <g className="emblem-ring">
        <text fill="#F4C382" fontSize="15" fontWeight="700" fontFamily="Plus Jakarta Sans Variable, sans-serif">
          <textPath href="#emblem-circle" textLength="458" lengthAdjust="spacing">VELVET DOUGH · ARTISANAL · VELVET DOUGH · ARTISANAL ·</textPath>
        </text>
      </g>
      {/* donat mini di tengah */}
      <circle cx="100" cy="100" r="34" fill="#F4C382" />
      <path
        d="M100 70c9 0 17 4 21 10 2 3 5 4 5 9 0 4-3 6-2 10 1 5 3 8 0 12-4 6-13 10-24 10s-20-4-24-10c-3-4 0-7 0-12 0-4-3-6-2-10 1-5 4-6 5-9 4-6 12-10 21-10Z"
        fill="#3B1F14"
      />
      <circle cx="100" cy="100" r="11" fill="#1E120C" />
    </svg>
  )
}
