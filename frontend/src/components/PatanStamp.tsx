/** A two-ink postage stamp for the contact postcard. */
export default function PatanStamp() {
  return (
    <svg className="stamp" viewBox="0 0 157 110" aria-hidden="true">
      <defs>
        <linearGradient id="evening" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#fb7843" />
          <stop offset="1" stopColor="#ffc190" />
        </linearGradient>
        <mask id="perforations">
          <rect
            x="67"
            y="5"
            width="80"
            height="100"
            fill="white"
            stroke="black"
            strokeWidth="5"
            strokeDasharray=".1 4.9"
            strokeLinecap="round"
          />
        </mask>
      </defs>
      <g transform="rotate(8 107 55)">
        <rect x="67" y="5" width="80" height="100" fill="#fffaf2" mask="url(#perforations)" />
        <rect x="73" y="11" width="68" height="88" fill="url(#evening)" />
        <circle cx="118" cy="42" r="16" fill="#fff2cd" />
        <g fill="#1a213b">
          <path d="M73 82V65h5v-4h7v9h6v-3h20v6h10v-8h7v-5h6v-6h4v9h3v36H73Z" />
          <path d="m101 19 2 8 2 2-1 2q4 5 14 7l-2 2H86l-2-2q11-3 14-7l-1-2 2-2ZM94 39h14v9H94z" />
          <path d="M95 46q-3 4-15 6l2 2h38l2-2q-12-2-15-6M90 53h22v9H90z" />
          <path d="M91 60q-4 4-15 6l3 2h44l3-2q-11-2-15-6M87 67h28v12H87z" />
        </g>
        <path
          d="M97 42v4m4-4v4m4-4v4M94 56v4m5-4v4m5-4v4m5-4v4M91 70v4m5-4v4m5-4v4m5-4v4m5-4v4m21-9v3m5-3v3"
          stroke="#ffc583"
          strokeWidth="2"
        />
        <path d="m81 23 1 3 3 1-3 1-1 3-1-3-3-1 3-1zm49-7 1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fff8d6" />
        <text x="108" y="93" fill="#fff7de" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="2">
          NEPAL
        </text>
      </g>
      <g stroke="#2c3249" strokeWidth="1.45" fill="none" opacity=".57" transform="rotate(-9 46 62)">
        {[0, 6, 12, 18].map((y) => (
          <path key={y} transform={'translate(0 ' + y + ')'} d="M4 55q9-7 19 0t20 0 20 0 20 0" />
        ))}
      </g>
    </svg>
  )
}
