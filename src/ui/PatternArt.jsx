// A small picture for each way of thinking (the patterns on Practice, and the algorithm pages on the site).
import { useEffect, useRef } from 'react';

/** @param {{ kind: string, big?: boolean }} props */
export function PatternArt({ kind, big }) {
  const accent = 'var(--accent)',
    violet = 'var(--violet)',
    mint = 'var(--mint)',
    ink = 'var(--ink-4)';
  const ref = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) ref.current?.pauseAnimations?.();
  }, [kind]);
  const svg = (kids) => (
    <svg
      ref={ref}
      viewBox="0 0 120 64"
      className={`pattern-art ${big ? 'big' : ''}`}
      aria-hidden="true"
    >
      {kids}
    </svg>
  );
  const bars = (hs, x0 = 10, w = 9, gap = 3, fill = ink) =>
    hs.map((h, i) => (
      <rect key={i} x={x0 + i * (w + gap)} y={56 - h} width={w} height={h} rx="2" fill={fill} />
    ));
  switch (kind) {
    case 'shape':
      return svg(
        <>
          {bars([10, 18, 8, 14], 6, 5, 2)}
          <rect
            x="44"
            y="16"
            width="32"
            height="32"
            rx="8"
            fill="none"
            stroke={accent}
            strokeWidth="2.4"
          />
          <text
            x="60"
            y="37"
            textAnchor="middle"
            fontFamily="var(--mono)"
            fontSize="14"
            fill={accent}
          >
            f
          </text>
          <path d="M33 32 H42 M78 32 H88" stroke={ink} strokeWidth="2" />
          <circle cx="100" cy="32" r="7" fill={mint} />
          <circle r="3.2" fill={violet}>
            <animateMotion dur="2.6s" repeatCount="indefinite" path="M18,32 L100,32" />
          </circle>
        </>,
      );
    case 'hash':
      return svg(
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={8 + i * 18}
              y="34"
              width="14"
              height="20"
              rx="3"
              fill="none"
              stroke={ink}
              strokeWidth="1.6"
            />
          ))}
          <rect x="62" y="34" width="14" height="20" rx="3" fill={accent} opacity=".18" />
          <circle cx="69" r="4" fill={accent}>
            <animate
              attributeName="cy"
              values="8;44;44;8"
              keyTimes="0;.35;.8;1"
              dur="2.4s"
              repeatCount="indefinite"
            />
          </circle>
          <text x="69" y="22" textAnchor="middle" fontSize="8" fill={ink} fontFamily="var(--mono)">
            #
          </text>
        </>,
      );
    case 'pointers':
      return svg(
        <>
          {bars([14, 22, 30, 18, 26, 12, 34, 20], 10, 9, 3)}
          <path d="M0 0 L5 8 L-5 8 Z" fill={accent}>
            <animateTransform
              attributeName="transform"
              type="translate"
              values="14 58;50 58;14 58"
              dur="3s"
              repeatCount="indefinite"
            />
          </path>
          <path d="M0 0 L5 8 L-5 8 Z" fill={violet}>
            <animateTransform
              attributeName="transform"
              type="translate"
              values="98 58;62 58;98 58"
              dur="3s"
              repeatCount="indefinite"
            />
          </path>
        </>,
      );
    case 'window':
      return svg(
        <>
          {bars([14, 22, 30, 18, 26, 12, 34, 20, 16], 6, 9, 3)}
          <rect
            y="12"
            width="34"
            height="46"
            rx="5"
            fill={accent}
            fillOpacity=".12"
            stroke={accent}
            strokeWidth="2"
          >
            <animate attributeName="x" values="4;76;4" dur="4s" repeatCount="indefinite" />
          </rect>
        </>,
      );
    case 'stack':
      return svg(
        <>
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x="36"
              y={48 - i * 9}
              width="48"
              height="7"
              rx="3.5"
              fill={i === 2 ? violet : ink}
            />
          ))}
          <rect x="36" width="48" height="7" rx="3.5" fill={accent}>
            <animate
              attributeName="y"
              values="4;21;21;4"
              keyTimes="0;.4;.75;1"
              dur="2.6s"
              repeatCount="indefinite"
            />
          </rect>
        </>,
      );
    case 'binary':
      return svg(
        <>
          {bars([6, 10, 14, 18, 22, 26, 30, 34, 38, 42], 8, 8, 3)}
          <rect
            y="8"
            height="50"
            rx="4"
            fill={accent}
            fillOpacity=".14"
            stroke={accent}
            strokeWidth="1.6"
          >
            <animate
              attributeName="x"
              values="6;61;61;83;6"
              keyTimes="0;.25;.5;.75;1"
              dur="4s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="width"
              values="110;55;55;22;110"
              keyTimes="0;.25;.5;.75;1"
              dur="4s"
              repeatCount="indefinite"
            />
          </rect>
        </>,
      );
    case 'heap':
      return svg(
        <>
          <path
            d="M60 14 L38 34 M60 14 L82 34 M38 34 L28 52 M38 34 L48 52 M82 34 L72 52 M82 34 L92 52"
            stroke={ink}
            strokeWidth="1.6"
          />
          {[
            [38, 34],
            [82, 34],
            [28, 52],
            [48, 52],
            [72, 52],
            [92, 52],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5.5" fill={ink} />
          ))}
          <circle cx="60" cy="14" r="8" fill={accent}>
            <animate attributeName="r" values="7;9;7" dur="1.8s" repeatCount="indefinite" />
          </circle>
        </>,
      );
    case 'tree':
      return svg(
        <>
          <path
            d="M60 10 L36 30 M60 10 L84 30 M36 30 L24 50 M36 30 L48 50 M84 30 L96 50"
            stroke={ink}
            strokeWidth="1.6"
          />
          {[
            [60, 10],
            [36, 30],
            [84, 30],
            [24, 50],
            [48, 50],
            [96, 50],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5.5" fill={i ? ink : violet} />
          ))}
          <circle r="3.4" fill={accent}>
            <animateMotion
              dur="3.2s"
              repeatCount="indefinite"
              path="M60,10 L36,30 L24,50 L36,30 L48,50 L36,30 L60,10 L84,30 L96,50 L84,30 L60,10"
            />
          </circle>
        </>,
      );
    case 'graph':
      return svg(
        <>
          {Array.from({ length: 21 }, (_, i) => {
            const x = i % 7,
              y = Math.floor(i / 7),
              d = Math.abs(x - 3) + Math.abs(y - 1);
            return (
              <rect
                key={i}
                x={10 + x * 15}
                y={8 + y * 17}
                width="12"
                height="14"
                rx="3"
                fill={mint}
              >
                <animate
                  attributeName="opacity"
                  values=".12;.12;1;1;.12"
                  keyTimes={`0;${(d * 0.12).toFixed(2)};${(d * 0.12 + 0.1).toFixed(2)};.85;1`}
                  dur="3s"
                  repeatCount="indefinite"
                />
              </rect>
            );
          })}
        </>,
      );
    case 'dp':
      return svg(
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i}>
              <rect
                x={8 + i * 15.5}
                y="22"
                width="13"
                height="20"
                rx="3"
                fill="none"
                stroke={ink}
                strokeWidth="1.4"
              />
              <rect x={8 + i * 15.5} y="22" width="13" height="20" rx="3" fill={accent}>
                <animate
                  attributeName="opacity"
                  values="0;0;.85;.85;0"
                  keyTimes={`0;${(i * 0.1).toFixed(2)};${(i * 0.1 + 0.06).toFixed(2)};.9;1`}
                  dur="3.4s"
                  repeatCount="indefinite"
                />
              </rect>
            </g>
          ))}
          <path
            d="M14 50 q8 8 16 0 M30 50 q8 8 16 0"
            stroke={violet}
            strokeWidth="1.4"
            fill="none"
          />
        </>,
      );
    case 'backtrack':
      return svg(
        <>
          <path
            d="M60 8 L34 30 L22 54 M34 30 L46 54 M60 8 L86 30 L74 54 M86 30 L98 54"
            stroke={ink}
            strokeWidth="1.6"
            fill="none"
          />
          <text x="22" y="62" textAnchor="middle" fontSize="9" fill="var(--rose-ink)">
            ✕
          </text>
          <text x="46" y="62" textAnchor="middle" fontSize="9" fill="var(--rose-ink)">
            ✕
          </text>
          <text x="74" y="62" textAnchor="middle" fontSize="9" fill={mint}>
            ✓
          </text>
          <circle r="3.6" fill={accent}>
            <animateMotion
              dur="4s"
              repeatCount="indefinite"
              path="M60,8 L34,30 L22,54 L34,30 L46,54 L34,30 L60,8 L86,30 L74,54"
            />
          </circle>
        </>,
      );
    case 'intervals':
      return svg(
        <>
          <rect y="14" width="40" height="8" rx="4" fill={accent}>
            <animate
              attributeName="x"
              values="10;18;18;10"
              keyTimes="0;.4;.8;1"
              dur="3s"
              repeatCount="indefinite"
            />
          </rect>
          <rect y="28" width="44" height="8" rx="4" fill={violet}>
            <animate
              attributeName="y"
              values="28;14;14;28"
              keyTimes="0;.4;.8;1"
              dur="3s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="x"
              values="40;48;48;40"
              keyTimes="0;.4;.8;1"
              dur="3s"
              repeatCount="indefinite"
            />
          </rect>
          <rect x="20" y="44" width="80" height="4" rx="2" fill={ink} />
          {[20, 40, 60, 80, 100].map((x) => (
            <rect key={x} x={x - 0.6} y="42" width="1.2" height="8" fill={ink} />
          ))}
        </>,
      );
    case 'design':
      return svg(
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={14 + i * 24}
              y="24"
              width="18"
              height="18"
              rx="4"
              fill={i === 3 ? accent : ink}
              opacity={i === 0 ? 0.45 : 1}
            />
          ))}
          <rect width="18" height="18" rx="4" fill={mint}>
            <animate
              attributeName="x"
              values="110;86;86;110"
              keyTimes="0;.35;.8;1"
              dur="3s"
              repeatCount="indefinite"
            />
            <animate attributeName="y" values="4;4;4;4" dur="3s" repeatCount="indefinite" />
          </rect>
          <path d="M20 50 H100" stroke={ink} strokeWidth="1.4" strokeDasharray="3 3" />
          <text x="14" y="60" fontSize="7" fill={ink} fontFamily="var(--round)">
            oldest
          </text>
          <text x="106" y="60" fontSize="7" fill={ink} textAnchor="end" fontFamily="var(--round)">
            newest
          </text>
        </>,
      );
    case 'beyond':
      return svg(
        <>
          <circle cx="60" cy="32" r="24" fill="none" stroke={ink} strokeWidth="1.4" />
          <ellipse cx="60" cy="32" rx="10" ry="24" fill="none" stroke={ink} strokeWidth="1" />
          <path d="M36 32 H84" stroke={ink} strokeWidth="1" />
          {[
            [40, 20],
            [80, 22],
            [46, 46],
            [76, 44],
            [60, 8],
            [60, 56],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.4" fill={[accent, violet, mint][i % 3]}>
              <animate
                attributeName="opacity"
                values=".3;1;.3"
                dur="2.4s"
                begin={`${i * 0.4}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}
        </>,
      );
    default:
      return svg(null);
  }
}
