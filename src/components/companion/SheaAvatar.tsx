'use client';

import { motion } from 'motion/react';

export type SheaState = 'idle' | 'thinking' | 'talking';

interface SheaAvatarProps {
  state?: SheaState;
  size?: number;
  onClick?: () => void;
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export default function SheaAvatar({
  state = 'idle',
  size = 150,
  onClick,
}: SheaAvatarProps) {
  const isThinking = state === 'thinking';
  const isTalking = state === 'talking';

  const leftBrowD = isThinking
    ? 'M 110 119 Q 122 116 133 120'
    : isTalking
      ? 'M 110 116 Q 122 111 133 116'
      : 'M 110 118 Q 122 113 133 118';
  const rightBrowD = isThinking
    ? 'M 167 120 Q 178 116 190 119'
    : isTalking
      ? 'M 167 116 Q 178 111 190 116'
      : 'M 167 118 Q 178 113 190 118';
  const mouthD = isTalking
    ? 'M 142 157 Q 150 164 158 157'
    : isThinking
      ? 'M 145 158 Q 150 160 155 158'
      : 'M 142 156 Q 150 161 158 156';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Talk to Shagor Verse, keeper of the archives"
      className="relative cursor-pointer select-none bg-transparent"
    >
      <motion.div
        className="shea-glow relative"
        animate={{ y: [0, -7, 0] }}
        transition={{
          duration: isTalking ? 2.2 : 3.6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.96 }}
      >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: 1.3 * size,
          height: 1.3 * size,
          background:
            'radial-gradient(circle, rgba(255,196,120,0.32) 0%, rgba(56,189,248,0.15) 48%, rgba(10,6,4,0) 76%)',
          filter: 'blur(6px)',
        }}
      />
      <svg
        viewBox="0 0 300 470"
        width={size}
        height={1.567 * size}
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="shea-cloak" x1="20%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#624331" />
            <stop offset="45%" stopColor="#4A3123" />
            <stop offset="85%" stopColor="#332016" />
            <stop offset="100%" stopColor="#24150E" />
          </linearGradient>
          <radialGradient id="shea-hood-interior" cx="50%" cy="48%" r="55%">
            <stop offset="0%" stopColor="#1A2C38" />
            <stop offset="55%" stopColor="#1E140E" />
            <stop offset="100%" stopColor="#120B07" />
          </radialGradient>
          <radialGradient id="shea-skin" cx="46%" cy="40%" r="58%">
            <stop offset="0%" stopColor="#FBE9D7" />
            <stop offset="62%" stopColor="#EED1B7" />
            <stop offset="88%" stopColor="#D6B092" />
            <stop offset="100%" stopColor="#BC9173" />
          </radialGradient>
          <radialGradient id="shea-blush" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E58D7A" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E58D7A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="shea-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3D678" />
            <stop offset="35%" stopColor="#C99E38" />
            <stop offset="70%" stopColor="#8F6A1B" />
            <stop offset="100%" stopColor="#D9B24C" />
          </linearGradient>
          <linearGradient id="shea-brass" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8C6A28" />
            <stop offset="30%" stopColor="#E4C165" />
            <stop offset="60%" stopColor="#B38932" />
            <stop offset="100%" stopColor="#694D18" />
          </linearGradient>
          <linearGradient id="shea-silver" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="45%" stopColor="#94A3B8" />
            <stop offset="80%" stopColor="#475569" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <radialGradient id="shea-iris" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="35%" stopColor="#38BDF8" />
            <stop offset="75%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0C4A6E" />
          </radialGradient>
          <linearGradient
            id="shea-crystal-l"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="50%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
          <linearGradient
            id="shea-crystal-r"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="55%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#082F49" />
          </linearGradient>
          <linearGradient id="shea-leather" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C4D2B" />
            <stop offset="50%" stopColor="#5C361B" />
            <stop offset="100%" stopColor="#3B200E" />
          </linearGradient>
          <linearGradient id="shea-pages" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F7DF94" />
            <stop offset="50%" stopColor="#D4A843" />
            <stop offset="100%" stopColor="#9A7320" />
          </linearGradient>
          <filter
            id="shea-crystal-glow"
            x="-60%"
            y="-60%"
            width="220%"
            height="220%"
          >
            <feGaussianBlur stdDeviation="5" result="b1" />
            <feGaussianBlur stdDeviation="10" result="b2" />
            <feMerge>
              <feMergeNode in="b2" />
              <feMergeNode in="b1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="shea-eye-l-clip">
            <ellipse cx="121" cy="130" rx="17" ry="18" />
          </clipPath>
          <clipPath id="shea-eye-r-clip">
            <ellipse cx="179" cy="130" rx="17" ry="18" />
          </clipPath>
        </defs>

        {/* Ground levitation halo */}
        <motion.ellipse
          cx="150"
          cy="452"
          rx="54"
          ry="8"
          stroke="var(--gold)"
          strokeWidth="1.5"
          strokeDasharray="5 4"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
        />

        {/* Crown floating crystal antenna */}
        <g>
          <motion.g
            style={{ originX: '150px', originY: '40px' }}
            initial={{ rotate: 0, opacity: 0 }}
            animate={{
              rotate: isThinking ? 360 : 0,
              opacity: isThinking ? 0.85 : 0,
            }}
            transition={{
              rotate: { duration: 7, repeat: Infinity, ease: 'linear' },
              opacity: { duration: 0.3 },
            }}
          >
            <circle
              cx="150"
              cy="40"
              r="22"
              stroke="#38BDF8"
              strokeWidth="1.1"
              strokeDasharray="3 5"
            />
            <circle cx="150" cy="18" r="1.8" fill="#BAE6FD" />
            <circle cx="150" cy="62" r="1.8" fill="#BAE6FD" />
            <circle cx="128" cy="40" r="1.8" fill="#BAE6FD" />
            <circle cx="172" cy="40" r="1.8" fill="#BAE6FD" />
          </motion.g>
          <rect
            x="143"
            y="62"
            width="14"
            height="8"
            rx="3"
            fill="url(#shea-brass)"
            stroke="#23140C"
            strokeWidth="1"
          />
          <path
            d="M 136 48 L 136 56 C 136 63, 164 63, 164 56 L 164 48"
            fill="none"
            stroke="url(#shea-silver)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle
            cx="136"
            cy="47"
            r="3"
            fill="url(#shea-gold)"
            stroke="#23140C"
            strokeWidth="0.8"
          />
          <circle
            cx="164"
            cy="47"
            r="3"
            fill="url(#shea-gold)"
            stroke="#23140C"
            strokeWidth="0.8"
          />
          <motion.g
            filter="url(#shea-crystal-glow)"
            style={{ originX: '150px', originY: '38px' }}
            animate={
              isThinking
                ? { y: [-2, -6, -2], scale: [1.05, 1.14, 1.05] }
                : { y: [0, -4, 0], scale: [1, 1.03, 1] }
            }
            transition={{
              duration: isThinking ? 1.3 : 2.6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <ellipse
              cx="150"
              cy="37"
              rx="11"
              ry="16"
              fill="#38BDF8"
              opacity="0.28"
            />
            <polygon
              points="150,22 142,34 144,48 150,53"
              fill="url(#shea-crystal-l)"
              stroke="#E0F2FE"
              strokeWidth="0.6"
            />
            <polygon
              points="150,22 158,34 156,48 150,53"
              fill="url(#shea-crystal-r)"
              stroke="#7DD3FC"
              strokeWidth="0.6"
            />
            <polygon
              points="150,27 146,35 150,48 154,35"
              fill="#E0F2FE"
              opacity="0.65"
            />
            <circle cx="147" cy="30" r="1.4" fill="#FFFFFF" />
          </motion.g>
        </g>

        {/* Hood */}
        <path
          d="M150 68 C 100 68 68 118 72 166 C 76 192 100 204 150 204 C 200 204 224 192 228 166 C 232 118 200 68 150 68 Z"
          fill="url(#shea-cloak)"
          stroke="#22130B"
          strokeWidth="1.6"
        />
        <path
          d="M150 68 C 100 68 68 118 72 166 C 76 192 100 204 150 204 C 200 204 224 192 228 166 C 232 118 200 68 150 68 Z"
          fill="none"
          stroke="url(#shea-gold)"
          strokeWidth="1.1"
          opacity="0.4"
        />
        <path
          d="M80 160 C 79 117 106 76 150 76 C 194 76 221 117 220 160"
          fill="none"
          stroke="url(#shea-gold)"
          strokeWidth="2"
          strokeDasharray="8 3 2 3"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M150 82 C 108 82 86 120 90 162 C 93 183 114 194 150 194 C 186 194 207 183 210 162 C 214 120 192 82 150 82 Z"
          fill="url(#shea-hood-interior)"
          stroke="#140C07"
          strokeWidth="1.4"
        />
        <path
          d="M94 159 C 98 180 120 190 150 190 C 180 190 202 180 206 159"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="1.8"
          opacity="0.28"
        />
        <rect
          x="80"
          y="120"
          width="9"
          height="22"
          rx="4"
          fill="url(#shea-brass)"
          stroke="#23140C"
          strokeWidth="1"
        />
        <circle cx="84.5" cy="131" r="3" fill="#38BDF8" opacity="0.75" />
        <rect
          x="211"
          y="120"
          width="9"
          height="22"
          rx="4"
          fill="url(#shea-brass)"
          stroke="#23140C"
          strokeWidth="1"
        />
        <circle cx="215.5" cy="131" r="3" fill="#38BDF8" opacity="0.75" />

        {/* Face & Eyes */}
        <g>
          <path
            d="M150 92 C 114 92 97 115 98 143 C 99 168 119 182 150 182 C 181 182 201 168 202 143 C 203 115 186 92 150 92 Z"
            fill="url(#shea-skin)"
            stroke="#8F674D"
            strokeWidth="1"
          />
          <path
            d="M 133 96 C 141 92 159 92 167 96 L 163 106 C 155 109 145 109 137 106 Z"
            fill="url(#shea-brass)"
            stroke="#2A1A0E"
            strokeWidth="1"
          />
          <circle
            cx="150"
            cy="99"
            r="2.8"
            fill="#38BDF8"
            stroke="#1E293B"
            strokeWidth="0.6"
          />
          <ellipse cx="113" cy="149" rx="11" ry="7" fill="url(#shea-blush)" />
          <ellipse cx="187" cy="149" rx="11" ry="7" fill="url(#shea-blush)" />
          <motion.path
            d={leftBrowD}
            stroke="#6E4934"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
            initial={false}
            animate={{ d: leftBrowD }}
            transition={{ duration: 0.3 }}
          />
          <motion.path
            d={rightBrowD}
            stroke="#6E4934"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
            initial={false}
            animate={{ d: rightBrowD }}
            transition={{ duration: 0.3 }}
          />

          {/* Left Eye */}
          <ellipse
            cx="121"
            cy="130"
            rx="18.5"
            ry="19.5"
            fill="#9A7258"
            opacity="0.35"
          />
          <ellipse
            cx="121"
            cy="130"
            rx="17"
            ry="18"
            fill="#F8FAFC"
            stroke="#4A3224"
            strokeWidth="1.2"
          />
          <g clipPath="url(#shea-eye-l-clip)">
            <circle cx="121" cy="130" r="12" fill="url(#shea-iris)" />
            <circle cx="121" cy="130" r="6.2" fill="#071926" />
            <ellipse
              cx="117"
              cy="125"
              rx="3.2"
              ry="2.4"
              fill="#FFFFFF"
              opacity="0.95"
            />
            <motion.rect
              x="104"
              y="112"
              width="34"
              height="0"
              rx="1"
              fill="#DFB89B"
              stroke="#6E4934"
              strokeWidth="1"
              initial={{ height: 0 }}
              animate={{ height: [0, 0, 36, 0, 0] }}
              transition={{
                duration: 4.2,
                times: [0, 0.46, 0.5, 0.54, 1],
                repeat: Infinity,
              }}
            />
          </g>

          {/* Right Eye */}
          <ellipse
            cx="179"
            cy="130"
            rx="18.5"
            ry="19.5"
            fill="#9A7258"
            opacity="0.35"
          />
          <ellipse
            cx="179"
            cy="130"
            rx="17"
            ry="18"
            fill="#F8FAFC"
            stroke="#4A3224"
            strokeWidth="1.2"
          />
          <g clipPath="url(#shea-eye-r-clip)">
            <circle cx="179" cy="130" r="12" fill="url(#shea-iris)" />
            <circle cx="179" cy="130" r="6.2" fill="#071926" />
            <ellipse
              cx="175"
              cy="125"
              rx="3.2"
              ry="2.4"
              fill="#FFFFFF"
              opacity="0.95"
            />
            <motion.rect
              x="162"
              y="112"
              width="34"
              height="0"
              rx="1"
              fill="#DFB89B"
              stroke="#6E4934"
              strokeWidth="1"
              initial={{ height: 0 }}
              animate={{ height: [0, 0, 36, 0, 0] }}
              transition={{
                duration: 4.2,
                times: [0, 0.46, 0.5, 0.54, 1],
                repeat: Infinity,
                delay: 0.08,
              }}
            />
          </g>

          <ellipse cx="150" cy="144" rx="4.5" ry="3.3" fill="#DDA488" />
          <motion.path
            d={mouthD}
            stroke="#7A4B36"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            initial={false}
            animate={{ d: mouthD }}
            transition={{ duration: 0.3 }}
          />
        </g>

        {/* Cloak, Boots & Brass Chestplate */}
        <g>
          <path
            d="M150 198 C 108 198 70 208 60 230 C 95 252 205 252 240 230 C 230 208 192 198 150 198 Z"
            fill="url(#shea-cloak)"
            stroke="#22130B"
            strokeWidth="1.6"
          />
          <path
            d="M70 226 C 110 245 190 245 230 226"
            fill="none"
            stroke="url(#shea-gold)"
            strokeWidth="2"
            strokeDasharray="8 3 2 3"
            opacity="0.85"
          />
          <path
            d="M118 232 C 95 270 70 358 55 426 C 80 441 118 437 142 419 C 146 358 148 288 150 234 Z"
            fill="url(#shea-cloak)"
            stroke="#22130B"
            strokeWidth="1.6"
          />
          <path
            d="M182 232 C 205 270 230 358 245 426 C 220 441 182 437 158 419 C 154 358 152 288 150 234 Z"
            fill="url(#shea-cloak)"
            stroke="#22130B"
            strokeWidth="1.6"
          />
          <path
            d="M140 240 C 135 300 130 364 120 418"
            fill="none"
            stroke="url(#shea-gold)"
            strokeWidth="1.8"
            strokeDasharray="7 3"
            opacity="0.75"
          />
          <path
            d="M160 240 C 165 300 170 364 180 418"
            fill="none"
            stroke="url(#shea-gold)"
            strokeWidth="1.8"
            strokeDasharray="7 3"
            opacity="0.75"
          />
          <path
            d="M122 416 L144 416 C146 431 144 441 133 442 C122 441 120 431 122 416 Z"
            fill="url(#shea-leather)"
            stroke="#231208"
            strokeWidth="1"
          />
          <path
            d="M156 416 L178 416 C180 431 178 441 167 442 C156 441 154 431 156 416 Z"
            fill="url(#shea-leather)"
            stroke="#231208"
            strokeWidth="1"
          />
          <path
            d="M120 438 L146 438 L146 442 L120 442 Z"
            fill="url(#shea-gold)"
            opacity="0.8"
          />
          <path
            d="M154 438 L180 438 L180 442 L154 442 Z"
            fill="url(#shea-gold)"
            opacity="0.8"
          />
          <path
            d="M120 236 C 140 228 160 228 180 236 L176 326 C 160 335 140 335 124 326 Z"
            fill="url(#shea-brass)"
            stroke="#2A1A0E"
            strokeWidth="1.4"
          />
          <circle cx="132" cy="248" r="2.6" fill="#FFF3C4" />
          <circle cx="168" cy="248" r="2.6" fill="#FFF3C4" />
          <circle
            cx="150"
            cy="270"
            r="12"
            fill="#1E293B"
            stroke="url(#shea-gold)"
            strokeWidth="2.2"
          />
          <motion.circle
            cx="150"
            cy="270"
            r="7.5"
            fill="#38BDF8"
            filter="url(#shea-crystal-glow)"
            animate={{ opacity: isThinking ? [0.7, 1, 0.7] : [0.85, 1, 0.85] }}
            transition={{ duration: isThinking ? 0.7 : 2.4, repeat: Infinity }}
          />
          <circle cx="147" cy="267" r="2" fill="#FFFFFF" opacity="0.85" />
        </g>

        {/* Mini Grimoire & Articulated Hands */}
        <g transform="translate(0, 95)">
          <motion.ellipse
            cx="146"
            cy="235"
            rx="42"
            ry="30"
            fill="#38BDF8"
            filter="url(#shea-crystal-glow)"
            initial={{ opacity: 0.08 }}
            animate={{ opacity: isThinking ? 0.55 : 0.08 }}
            transition={{ duration: 0.4 }}
          />
          <path
            d="M 118 219 L 168 227 L 168 258 L 118 250 Z"
            fill="#2A160B"
            stroke="#1A0D06"
            strokeWidth="1"
          />
          <path
            d="M 118 219 L 125 215 L 174 223 L 168 227 Z"
            fill="url(#shea-pages)"
            stroke="#5E4312"
            strokeWidth="0.6"
          />
          <path
            d="M 168 227 L 174 223 L 174 254 L 168 258 Z"
            fill="url(#shea-pages)"
            stroke="#5E4312"
            strokeWidth="0.6"
          />
          <path
            d="M 115 220 L 166 228 L 166 259 L 115 251 Z"
            fill="url(#shea-leather)"
            stroke="#231208"
            strokeWidth="1.1"
          />
          <path
            d="M 120 232 L 162 238 L 162 243 L 120 237 Z"
            fill="none"
            stroke="url(#shea-gold)"
            strokeWidth="0.8"
          />
          <circle
            cx="140"
            cy="243"
            r="7"
            fill="none"
            stroke="url(#shea-gold)"
            strokeWidth="0.9"
          />
          <motion.circle
            cx="140"
            cy="243"
            r="1.8"
            fill="#38BDF8"
            animate={{ opacity: isThinking ? [0.6, 1, 0.6] : [0.9, 1, 0.9] }}
            transition={{ duration: isThinking ? 0.6 : 2, repeat: Infinity }}
          />
          <rect
            x="99"
            y="236"
            width="10"
            height="13"
            rx="2.5"
            transform="rotate(-8 99 236)"
            fill="url(#shea-brass)"
            stroke="#23140C"
            strokeWidth="0.8"
          />
          <rect
            x="107"
            y="235"
            width="11"
            height="4"
            rx="2"
            fill="url(#shea-silver)"
            stroke="#1E293B"
            strokeWidth="0.6"
          />
          <rect
            x="107"
            y="240"
            width="12"
            height="4"
            rx="2"
            fill="url(#shea-silver)"
            stroke="#1E293B"
            strokeWidth="0.6"
          />
          <rect
            x="107"
            y="245"
            width="11"
            height="4"
            rx="2"
            fill="url(#shea-silver)"
            stroke="#1E293B"
            strokeWidth="0.6"
          />
          <rect
            x="179"
            y="241"
            width="10"
            height="13"
            rx="2.5"
            transform="rotate(8 179 241)"
            fill="url(#shea-brass)"
            stroke="#23140C"
            strokeWidth="0.8"
          />
          <rect
            x="167"
            y="240"
            width="11"
            height="4"
            rx="2"
            fill="url(#shea-silver)"
            stroke="#1E293B"
            strokeWidth="0.6"
          />
          <rect
            x="166"
            y="245"
            width="12"
            height="4"
            rx="2"
            fill="url(#shea-silver)"
            stroke="#1E293B"
            strokeWidth="0.6"
          />
          <rect
            x="168"
            y="250"
            width="10"
            height="4"
            rx="2"
            fill="url(#shea-silver)"
            stroke="#1E293B"
            strokeWidth="0.6"
          />
        </g>

        {/* Talking equalizer bars */}
        {isTalking && (
          <g>
            {[136, 144, 156, 164].map((x, idx) => (
              <motion.rect
                key={x}
                x={x - 1.6}
                y={206}
                width="3.2"
                height="4"
                rx="1.2"
                fill="#38BDF8"
                initial={{ height: 4, y: 206 }}
                animate={{ height: [4, 11, 4], y: [206, 199.5, 206] }}
                transition={{
                  duration: 0.45,
                  repeat: Infinity,
                  delay: 0.1 * idx,
                }}
              />
            ))}
          </g>
        )}

        {/* Thinking orbiting runes */}
        {isThinking && (
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '150px', originY: '130px' }}
          >
            {['✶', 'ᚱ', '✧'].map((rune, idx) => {
              const angle = (idx * Math.PI * 2) / 3;
              return (
                <text
                  key={rune}
                  x={round3(150 + 72 * Math.cos(angle))}
                  y={round3(130 + 62 * Math.sin(angle))}
                  fill="var(--gold-bright)"
                  fontSize="13"
                  opacity="0.9"
                >
                  {rune}
                </text>
              );
            })}
          </motion.g>
        )}
      </svg>
      </motion.div>
    </button>
  );
}
