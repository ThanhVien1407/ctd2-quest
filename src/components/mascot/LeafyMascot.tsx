import React from 'react';
import { motion } from 'framer-motion';
import type { MascotMood } from '../../types/app';

export interface LeafyMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
  showAura?: boolean;
}

const MOOD_ANIMATIONS: Record<
  MascotMood,
  {
    y: number[];
    rotate: number[];
    scale: number[];
    duration: number;
  }
> = {
  idle: {
    y: [0, -3.5, 0],
    rotate: [0, 1.2, 0, -1.2, 0],
    scale: [1, 1.02, 1],
    duration: 3.0,
  },
  cheer: {
    y: [0, -7, 0],
    rotate: [0, -4, 4, 0],
    scale: [1, 1.06, 1],
    duration: 1.05,
  },
  think: {
    y: [0, -3, 0],
    rotate: [0, -2.5, -1.5, 0],
    scale: [1, 1.01, 1],
    duration: 2.3,
  },
  celebrate: {
    y: [0, -11, 0, -5, 0],
    rotate: [0, 5, -5, 2.5, 0],
    scale: [1, 1.09, 0.98, 1.04, 1],
    duration: 1.15,
  },
  encourage: {
    y: [0, -4.5, 0],
    rotate: [0, 2, -2, 0],
    scale: [1, 1.04, 1],
    duration: 1.75,
  },
  party: {
    y: [0, -12, 0, -8, 0],
    rotate: [-5, 5, -4, 4, -5],
    scale: [1, 1.11, 0.97, 1.07, 1],
    duration: 0.92,
  },
};

/**
 * Cute, petite Soft-Orange / Peach-Apricot Fox Mascot (#FB923C / #FDBA74 / #FFF7ED)
 * wearing an Emerald Green (#10B981) cozy scarf & sleek Emerald headphones!
 */
export function LeafyMascot({
  mood = 'idle',
  size = 80,
  className = '',
  showAura = true,
}: LeafyMascotProps) {
  const anim = MOOD_ANIMATIONS[mood] || MOOD_ANIMATIONS.idle;

  return (
    <motion.div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
      animate={{
        y: anim.y,
        rotate: anim.rotate,
        scale: anim.scale,
      }}
      transition={{
        duration: anim.duration,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      aria-label={`Foxy mascot (${mood})`}
    >
      {showAura && (
        <div
          className={`absolute inset-1.5 rounded-full blur-md transition-colors duration-500 ${
            mood === 'party'
              ? 'bg-orange-300/50'
              : mood === 'celebrate'
              ? 'bg-emerald-300/45'
              : mood === 'encourage'
              ? 'bg-amber-200/50'
              : mood === 'think'
              ? 'bg-sky-200/45'
              : 'bg-orange-200/40'
          }`}
        />
      )}

      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full drop-shadow-md"
      >
        <defs>
          {/* Warm Soft-Orange / Peach-Apricot Fox Fur */}
          <linearGradient id="foxFurGrad" x1="25" y1="22" x2="95" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="52%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          {/* Cream White Cheeks, Belly & Tail Tip */}
          <linearGradient id="foxCreamGrad" x1="40" y1="54" x2="80" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFF7ED" />
          </linearGradient>
          {/* Cozy Emerald Green Scarf & Headphone Trim */}
          <linearGradient id="foxEmeraldScarf" x1="30" y1="74" x2="90" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="55%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        {/* Soft ground shadow */}
        <ellipse cx="60" cy="111" rx="25" ry="4.5" fill="#9A3412" fillOpacity="0.14" />

        {/* Petite Fluffy Fox Tail with Cream Tip */}
        <path
          d="M80 95C96 95 109 83 107 69C105 58 94 58 88 66C84 72 81 82 77 88Z"
          fill="url(#foxFurGrad)"
        />
        <path
          d="M102 60.5C106 62 108 66.5 107 71.5C102.5 73.5 96.5 72 93 68C94.5 63.5 98 60.5 102 60.5Z"
          fill="url(#foxCreamGrad)"
        />

        {/* Petite Cute Fox Torso */}
        <rect x="39" y="76" width="42" height="29" rx="16" fill="url(#foxFurGrad)" />
        {/* Cream Belly Patch */}
        <ellipse cx="60" cy="93" rx="12.5" ry="9.5" fill="url(#foxCreamGrad)" />

        {/* Emerald Headphone Headband */}
        <path
          d="M23 58C23 35 39 22 60 22C81 22 97 35 97 58"
          stroke="#065F46"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M39 24.5C45.5 22 52.5 21 60 21C67.5 21 74.5 22 81 24.5"
          stroke="#10B981"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Petite Pointed Fox Ears (Apricot outside, warm cream/peach inside, cute dark ear tips) */}
        <path
          d="M27 46L18 18C17.4 16 19.6 14.4 21.5 15.5L45 30Z"
          fill="url(#foxFurGrad)"
        />
        <path d="M21 15.5L18 18L20.5 25.5L26.5 19Z" fill="#7C2D12" />
        <path d="M29 42L23 23L40 33Z" fill="#FFEDD5" />

        <path
          d="M93 46L102 18C102.6 16 100.4 14.4 98.5 15.5L75 30Z"
          fill="url(#foxFurGrad)"
        />
        <path d="M99 15.5L102 18L99.5 25.5L93.5 19Z" fill="#7C2D12" />
        <path d="M91 42L97 23L80 33Z" fill="#FFEDD5" />

        {/* Cute little fluffy fur tuft on top of head */}
        <path
          d="M55 29C56 24 59 22 60 21C62 23 63.5 25 65 29Z"
          fill="#FDBA74"
        />

        {/* Party Crown when mood === 'party' */}
        {mood === 'party' && (
          <g>
            <path
              d="M47 28L51 14L60 21L69 14L73 28Z"
              fill="#F59E0B"
              stroke="#FFF7ED"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="51" cy="13" r="2.2" fill="#10B981" />
            <circle cx="60" cy="19" r="2.2" fill="#FB923C" />
            <circle cx="69" cy="13" r="2.2" fill="#38BDF8" />
          </g>
        )}

        {/* Fox Head */}
        <path
          d="M25 57C25 39 40 28 60 28C80 28 95 39 95 57C95 73 81 82 60 82C39 82 25 73 25 57Z"
          fill="url(#foxFurGrad)"
        />

        {/* Signature Fox Cream-White Cheek & Muzzle Mask */}
        <path
          d="M26.5 60.5C33.5 55.5 43.5 56.5 51 63C55 59.5 65 59.5 69 63C76.5 56.5 86.5 55.5 93.5 60.5C91 74 78 82.5 60 82.5C42 82.5 29 74 26.5 60.5Z"
          fill="url(#foxCreamGrad)"
        />

        {/* Sleek Emerald Green Headphones Ear Cups */}
        <rect x="16" y="49" width="11" height="22" rx="5.5" fill="#059669" stroke="#ECFDF5" strokeWidth="1.5" />
        <rect x="18.5" y="53.5" width="3.5" height="13" rx="1.75" fill="#A7F3D0" />
        <rect x="93" y="49" width="11" height="22" rx="5.5" fill="#059669" stroke="#ECFDF5" strokeWidth="1.5" />
        <rect x="98" y="53.5" width="3.5" height="13" rx="1.75" fill="#A7F3D0" />

        {/* Cozy Emerald Green Scarf with cute tail knot */}
        <rect x="36" y="76" width="48" height="9.5" rx="4.75" fill="url(#foxEmeraldScarf)" />
        <path
          d="M67 82L74 95C74.5 96.2 73.5 97.5 72.2 97.2L65.5 95.5L63 83Z"
          fill="#10B981"
        />
        <path d="M42 80.5H76" stroke="#A7F3D0" strokeWidth="1.3" strokeDasharray="3 3" strokeLinecap="round" />

        {/* Soft Peach-Pink Blush Cheeks */}
        <ellipse cx="38" cy="66" rx="5.2" ry="3" fill="#FB7185" fillOpacity="0.45" />
        <ellipse cx="82" cy="66" rx="5.2" ry="3" fill="#FB7185" fillOpacity="0.45" />

        {/* Cute Whiskers */}
        <path d="M23 63L30 64.5M23.5 67.5L30.5 67.5" stroke="#FED7AA" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M97 63L90 64.5M96.5 67.5L89.5 67.5" stroke="#FED7AA" strokeWidth="1.4" strokeLinecap="round" />

        {/* EXPRESSIVE EYES BY MOOD */}
        {(mood === 'idle' || mood === 'encourage') && (
          <g>
            <circle cx="45" cy="54.5" r="5.6" fill="#1E293B" />
            <circle cx="43.2" cy="52.6" r="2.1" fill="#FFFFFF" />
            <circle cx="46.8" cy="56.3" r="1" fill="#FED7AA" />

            <circle cx="75" cy="54.5" r="5.6" fill="#1E293B" />
            <circle cx="73.2" cy="52.6" r="2.1" fill="#FFFFFF" />
            <circle cx="76.8" cy="56.3" r="1" fill="#FED7AA" />

            {mood === 'encourage' && (
              <>
                <path d="M39 46L49.5 47.8" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M81 46L70.5 47.8" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
              </>
            )}
          </g>
        )}

        {mood === 'cheer' && (
          <g>
            <path
              d="M39.5 55.5C41.5 50.5 48.5 50.5 50.5 55.5"
              stroke="#1E293B"
              strokeWidth="3.1"
              strokeLinecap="round"
            />
            <path
              d="M69.5 55.5C71.5 50.5 78.5 50.5 80.5 55.5"
              stroke="#1E293B"
              strokeWidth="3.1"
              strokeLinecap="round"
            />
          </g>
        )}

        {mood === 'think' && (
          <g>
            <circle cx="45" cy="53.5" r="5.3" fill="#1E293B" />
            <circle cx="46.5" cy="51.2" r="2" fill="#FFFFFF" />
            <circle cx="75" cy="53.5" r="5.3" fill="#1E293B" />
            <circle cx="76.5" cy="51.2" r="2" fill="#FFFFFF" />
            <path d="M38.5 46C41.5 44.2 46 44.2 49 46" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
            <path d="M70.5 44C74.5 42 79 43 82 45.5" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {(mood === 'celebrate' || mood === 'party') && (
          <g>
            <path
              d="M45 48L46.7 52.2L51.2 52.7L47.7 55.6L48.8 60L45 57.6L41.2 60L42.3 55.6L38.8 52.7L43.3 52.2Z"
              fill="#F59E0B"
              stroke="#7C2D12"
              strokeWidth="1.1"
            />
            <path
              d="M75 48L76.7 52.2L81.2 52.7L77.7 55.6L78.8 60L75 57.6L71.2 60L72.3 55.6L68.8 52.7L73.3 52.2Z"
              fill="#F59E0B"
              stroke="#7C2D12"
              strokeWidth="1.1"
            />
          </g>
        )}

        {/* Petite Button Fox Nose */}
        <path d="M56.8 62C58.3 61 61.7 61 63.2 62L60 65.2Z" fill="#1E293B" />

        {/* MOUTH BY MOOD */}
        {mood === 'idle' && (
          <path
            d="M54.5 67.5C56.5 70 59.5 69.5 60 67.8C60.5 69.5 63.5 70 65.5 67.5"
            stroke="#1E293B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {mood === 'think' && <circle cx="62" cy="69" r="2.2" fill="#1E293B" />}
        {mood === 'encourage' && (
          <path
            d="M53.5 68C56.5 71.5 63.5 71.5 66.5 67.5"
            stroke="#1E293B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
        {(mood === 'cheer' || mood === 'celebrate' || mood === 'party') && (
          <g>
            <path
              d="M52.5 67C52.5 73.5 67.5 73.5 67.5 67Z"
              fill="#F43F5E"
              stroke="#1E293B"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M56 71C58 69.6 62 69.6 64 71" stroke="#FDA4AF" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {/* PETITE FOX PAWS BY MOOD */}
        {mood === 'idle' && (
          <>
            <ellipse cx="40" cy="91" rx="5.5" ry="4.5" fill="#EA580C" />
            <ellipse cx="80" cy="91" rx="5.5" ry="4.5" fill="#EA580C" />
          </>
        )}
        {mood === 'cheer' && (
          <>
            <ellipse cx="40" cy="90" rx="5.5" ry="4.5" fill="#EA580C" />
            <ellipse cx="87" cy="76" rx="6" ry="4.8" transform="rotate(-25 87 76)" fill="#FB923C" />
          </>
        )}
        {mood === 'think' && (
          <>
            <ellipse cx="52" cy="75.5" rx="5.5" ry="4.5" transform="rotate(-15 52 75.5)" fill="#FB923C" />
            <ellipse cx="80" cy="91" rx="5.5" ry="4.5" fill="#EA580C" />
          </>
        )}
        {(mood === 'celebrate' || mood === 'party') && (
          <>
            <ellipse cx="32" cy="75" rx="6" ry="4.6" transform="rotate(28 32 75)" fill="#FB923C" />
            <ellipse cx="88" cy="75" rx="6" ry="4.6" transform="rotate(-28 88 75)" fill="#FB923C" />
          </>
        )}
        {mood === 'encourage' && (
          <>
            <ellipse cx="35" cy="84" rx="5.8" ry="4.6" transform="rotate(15 35 84)" fill="#FB923C" />
            <ellipse cx="85" cy="84" rx="5.8" ry="4.6" transform="rotate(-15 85 84)" fill="#FB923C" />
          </>
        )}

        {/* Petite Dark-Tipped Fox Feet */}
        <ellipse cx="49" cy="106" rx="6.8" ry="4" fill="#9A3412" />
        <ellipse cx="71" cy="106" rx="6.8" ry="4" fill="#9A3412" />

        {/* EXTRA MOOD SPARKLES */}
        {mood === 'think' && (
          <g>
            <circle cx="96" cy="24" r="8.5" fill="#FFF7ED" stroke="#FB923C" strokeWidth="2" />
            <text
              x="96"
              y="28"
              textAnchor="middle"
              fill="#EA580C"
              fontSize="11.5"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              ?
            </text>
          </g>
        )}
        {mood === 'cheer' && (
          <g>
            <path d="M98 30L100 35L105 37L100 39L98 44L96 39L91 37L96 35Z" fill="#10B981" />
            <circle cx="20" cy="34" r="2.5" fill="#FB923C" />
          </g>
        )}
        {mood === 'encourage' && (
          <path
            d="M98 34C98 31.5 101.5 31.5 102.5 34C103.5 31.5 107 31.5 107 34C107 37.5 102.5 40.5 102.5 40.5C102.5 40.5 98 37.5 98 34Z"
            fill="#FB923C"
          />
        )}
        {(mood === 'celebrate' || mood === 'party') && (
          <g>
            <path d="M16 28L18 33L23 35L18 37L16 42L14 37L9 35L14 33Z" fill="#FB923C" />
            <path d="M103 26L105 31L110 33L105 35L103 40L101 35L96 33L101 31Z" fill="#10B981" />
            <circle cx="24" cy="18" r="2.5" fill="#10B981" />
            <circle cx="95" cy="15" r="2.5" fill="#FB923C" />
          </g>
        )}
      </svg>
    </motion.div>
  );
}
