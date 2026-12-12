interface ArchiveCrestProps {
  size?: number;
  className?: string;
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export default function ArchiveCrest({
  size = 140,
  className = '',
}: ArchiveCrestProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle
        cx="100"
        cy="100"
        r="92"
        stroke="var(--gold)"
        strokeWidth="2"
        opacity="0.9"
      />
      <circle
        cx="100"
        cy="100"
        r="84"
        stroke="var(--gold)"
        strokeWidth="0.8"
        opacity="0.55"
      />
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i * Math.PI * 2) / 24;
        const x1 = round3(100 + 86 * Math.cos(angle));
        const y1 = round3(100 + 86 * Math.sin(angle));
        const x2 = round3(100 + 90 * Math.cos(angle));
        const y2 = round3(100 + 90 * Math.sin(angle));
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="var(--gold)"
            strokeWidth={i % 6 === 0 ? 2 : 1}
            opacity={i % 6 === 0 ? 0.9 : 0.5}
          />
        );
      })}
      <path
        d="M30 128 Q44 160 78 172"
        stroke="var(--gold)"
        strokeWidth="1.6"
        opacity="0.8"
      />
      <path
        d="M170 128 Q156 160 122 172"
        stroke="var(--gold)"
        strokeWidth="1.6"
        opacity="0.8"
      />
      {[0.15, 0.35, 0.55, 0.75, 0.95].map((t, i) => {
        const x = 30 + 48 * t;
        const y = 128 + 44 * t;
        return (
          <g key={`l${i}`}>
            <path
              d={`M${x} ${y} q-9 -7 -13 -16`}
              stroke="var(--gold)"
              strokeWidth="1.3"
              opacity="0.75"
            />
            <path
              d={`M${200 - x} ${y} q9 -7 13 -16`}
              stroke="var(--gold)"
              strokeWidth="1.3"
              opacity="0.75"
            />
          </g>
        );
      })}
      {Array.from({ length: 7 }).map((_, i) => {
        const angle = Math.PI + (Math.PI * (i + 1)) / 8;
        const x1 = round3(100 + 34 * Math.cos(angle));
        const y1 = round3(104 + 30 * Math.sin(angle));
        const x2 = round3(100 + 54 * Math.cos(angle));
        const y2 = round3(104 + 50 * Math.sin(angle));
        return (
          <line
            key={`b${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="var(--gold-bright)"
            strokeWidth="1.4"
            opacity="0.8"
          />
        );
      })}
      <g transform="translate(100 52)">
        <path
          d="M0 -14 L3.2 -4.2 L13 -4.2 L5 1.8 L8 11.5 L0 5.6 L-8 11.5 L-5 1.8 L-13 -4.2 L-3.2 -4.2 Z"
          fill="var(--gold-bright)"
          opacity="0.95"
        />
        <circle cx="0" cy="0" r="3" fill="var(--walnut)" />
      </g>
      <g transform="translate(100 112)">
        <path
          d="M-46 10 Q-46 24 -40 26 L-2 36 Q0 37 2 36 L40 26 Q46 24 46 10 L46 6 L0 18 L-46 6 Z"
          fill="var(--gold)"
          opacity="0.9"
        />
        <path
          d="M-44 -14 Q-22 -26 0 -12 L0 20 Q-22 6 -44 14 Z"
          fill="var(--aged-paper)"
          stroke="var(--gold)"
          strokeWidth="1.4"
        />
        <path
          d="M44 -14 Q22 -26 0 -12 L0 20 Q22 6 44 14 Z"
          fill="var(--aged-paper)"
          stroke="var(--gold)"
          strokeWidth="1.4"
        />
        {[-6, 0, 6].map((offset, i) => (
          <g key={`t${i}`}>
            <path
              d={`M-36 ${offset - 2} Q-20 ${offset - 8} -6 ${offset - 1}`}
              stroke="var(--coffee)"
              strokeWidth="1.1"
              opacity="0.8"
            />
            <path
              d={`M36 ${offset - 2} Q20 ${offset - 8} 6 ${offset - 1}`}
              stroke="var(--coffee)"
              strokeWidth="1.1"
              opacity="0.8"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
