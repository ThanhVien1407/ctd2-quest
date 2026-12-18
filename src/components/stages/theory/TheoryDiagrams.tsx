import React from 'react';

interface UnitTheoryDiagramsProps {
  unit: number;
}

function Unit1Diagrams() {
  const milestones = [
    { label: 'Newspaper', sub: '17th c.', color: '#64748B', bg: '#F1F5F9', x: 55 },
    { label: 'Radio', sub: '1920s', color: '#0EA5E9', bg: '#E0F2FE', x: 185 },
    { label: 'TV', sub: '1950s', color: '#6366F1', bg: '#EEF2FF', x: 315 },
    { label: 'Internet', sub: '1990s', color: '#10B981', bg: '#ECFDF5', x: 445 },
    { label: 'Social Media', sub: '2000s', color: '#FB923C', bg: '#FFF7ED', x: 575 },
    { label: 'AR / VR', sub: '2010s', color: '#8B5CF6', bg: '#F5F3FF', x: 705 },
    { label: 'Metaverse', sub: '2020s+', color: '#059669', bg: '#D1FAE5', x: 835 },
  ];

  return (
    <div className="space-y-4">
      {/* (a) Timeline of Media Evolution */}
      <div className="rounded-xl border border-emerald-100 bg-gradient-to-br from-emerald-50/40 via-white to-orange-50/40 p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            1A. Media Evolution Timeline (Tiến hóa Truyền thông)
          </span>
          <span className="text-[11px] font-medium text-slate-500">One-way → Interactive → Immersive</span>
        </div>
        <div className="overflow-x-auto pb-1">
          <svg
            viewBox="0 0 900 155"
            className="h-auto min-w-[680px] w-full"
            role="img"
            aria-label="Timeline of Media Evolution from Newspaper to Metaverse"
          >
            <defs>
              <linearGradient id="u1-timeline-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#94A3B8" />
                <stop offset="45%" stopColor="#10B981" />
                <stop offset="75%" stopColor="#FB923C" />
                <stop offset="100%" stopColor="#6366F1" />
              </linearGradient>
              <marker id="u1-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 8 5 L 0 9 z" fill="#6366F1" />
              </marker>
            </defs>

            {/* Connecting bar */}
            <line
              x1="55"
              y1="62"
              x2="862"
              y2="62"
              stroke="url(#u1-timeline-grad)"
              strokeWidth="4"
              strokeLinecap="round"
              markerEnd="url(#u1-arrow)"
            />

            {/* Phase brackets */}
            <rect x="20" y="122" width="320" height="22" rx="11" fill="#F1F5F9" />
            <text x="180" y="137" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
              Traditional Media (One-Way Broadcast)
            </text>
            <rect x="375" y="122" width="505" height="22" rx="11" fill="#ECFDF5" stroke="#A7F3D0" />
            <text x="627" y="137" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
              Emerging Media (Interactive, Algorithmic &amp; Immersive)
            </text>

            {/* Nodes */}
            {milestones.map((m, idx) => (
              <g key={m.label}>
                <circle cx={m.x} cy="62" r="16" fill={m.bg} stroke={m.color} strokeWidth="2.5" />
                <text x={m.x} y="66" textAnchor="middle" fontSize="11" fontWeight="800" fill={m.color}>
                  {idx + 1}
                </text>
                <text x={m.x} y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
                  {m.label}
                </text>
                <text x={m.x} y="97" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748B">
                  {m.sub}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* (b) 4-Block Argumentative Essay Structure */}
      <div className="rounded-xl border border-emerald-100 bg-white p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
            1B. 4-Paragraph Argumentative Essay Blueprint (Chuẩn 30 điểm)
          </span>
          <span className="text-[11px] font-medium text-slate-500">~250–300 words</span>
        </div>
        <div className="overflow-x-auto pb-1">
          <svg
            viewBox="0 0 900 175"
            className="h-auto min-w-[680px] w-full"
            role="img"
            aria-label="4-Paragraph Argumentative Essay Structure Diagram"
          >
            <defs>
              <marker id="u1-flow-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 8 5 L 0 9 z" fill="#10B981" />
              </marker>
            </defs>

            {/* Block 1: Intro */}
            <rect x="10" y="16" width="198" height="142" rx="14" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
            <rect x="22" y="28" width="52" height="20" rx="10" fill="#10B981" />
            <text x="48" y="42" textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFFFFF">PARA 1</text>
            <text x="22" y="68" fontSize="14" fontWeight="800" fill="#065F46">Introduction</text>
            <text x="22" y="90" fontSize="11" fontWeight="600" fill="#334155">• Hook / Context</text>
            <text x="22" y="110" fontSize="11" fontWeight="600" fill="#334155">• Paraphrase Prompt</text>
            <text x="22" y="130" fontSize="11" fontWeight="700" fill="#047857">• Clear Thesis (2 ideas)</text>

            <line x1="210" y1="87" x2="232" y2="87" stroke="#10B981" strokeWidth="2.5" markerEnd="url(#u1-flow-arrow)" />

            {/* Block 2: Body 1 PEEL */}
            <rect x="236" y="16" width="202" height="142" rx="14" fill="#F0F9FF" stroke="#0EA5E9" strokeWidth="2" />
            <rect x="248" y="28" width="52" height="20" rx="10" fill="#0EA5E9" />
            <text x="274" y="42" textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFFFFF">PARA 2</text>
            <text x="248" y="68" fontSize="14" fontWeight="800" fill="#075985">Body 1 (PEEL)</text>
            <text x="248" y="90" fontSize="11" fontWeight="600" fill="#334155">• P: Topic Sentence</text>
            <text x="248" y="110" fontSize="11" fontWeight="600" fill="#334155">• E: Explain + Evidence</text>
            <text x="248" y="130" fontSize="11" fontWeight="700" fill="#0369A1">• L: Link back to Thesis</text>

            <line x1="440" y1="87" x2="462" y2="87" stroke="#10B981" strokeWidth="2.5" markerEnd="url(#u1-flow-arrow)" />

            {/* Block 3: Body 2 Counter & Refute */}
            <rect x="466" y="16" width="208" height="142" rx="14" fill="#FFF7ED" stroke="#FB923C" strokeWidth="2" />
            <rect x="478" y="28" width="52" height="20" rx="10" fill="#FB923C" />
            <text x="504" y="42" textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFFFFF">PARA 3</text>
            <text x="478" y="68" fontSize="14" fontWeight="800" fill="#9A3412">Body 2 (Counter)</text>
            <text x="478" y="90" fontSize="11" fontWeight="600" fill="#334155">• Concession (Admittedly...)</text>
            <text x="478" y="110" fontSize="11" fontWeight="600" fill="#334155">• Refutation (However...)</text>
            <text x="478" y="130" fontSize="11" fontWeight="700" fill="#C2410C">• Hedged Evidence (C1)</text>

            <line x1="676" y1="87" x2="698" y2="87" stroke="#10B981" strokeWidth="2.5" markerEnd="url(#u1-flow-arrow)" />

            {/* Block 4: Conclusion */}
            <rect x="702" y="16" width="188" height="142" rx="14" fill="#EEF2FF" stroke="#6366F1" strokeWidth="2" />
            <rect x="714" y="28" width="52" height="20" rx="10" fill="#6366F1" />
            <text x="740" y="42" textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFFFFF">PARA 4</text>
            <text x="714" y="68" fontSize="14" fontWeight="800" fill="#3730A3">Conclusion</text>
            <text x="714" y="90" fontSize="11" fontWeight="600" fill="#334155">• Restate Thesis</text>
            <text x="714" y="110" fontSize="11" fontWeight="600" fill="#334155">• Synthesize Key Points</text>
            <text x="714" y="130" fontSize="11" fontWeight="700" fill="#4338CA">• Outlook / No New Idea</text>
          </svg>
        </div>
      </div>
    </div>
  );
}

function Unit2Diagrams() {
  const hciNodes = [
    { name: '1. GUI', desc: 'Icons & Menus', x: 145, y: 55, color: '#10B981', bg: '#ECFDF5' },
    { name: '2. CLI', desc: 'Text Commands', x: 450, y: 38, color: '#0EA5E9', bg: '#F0F9FF' },
    { name: '3. Voice / VUI', desc: 'Speech Control', x: 755, y: 55, color: '#6366F1', bg: '#EEF2FF' },
    { name: '4. Touch & Gesture', desc: 'Swipe / Motion', x: 115, y: 175, color: '#FB923C', bg: '#FFF7ED' },
    { name: '5. AR / VR', desc: 'Spatial 3D UI', x: 785, y: 175, color: '#8B5CF6', bg: '#F5F3FF' },
    { name: '6. Brain (BCI)', desc: 'Neural Signals', x: 145, y: 295, color: '#EC4899', bg: '#FDF2F8' },
    { name: '7. Wearable / IoT', desc: 'Ubiquitous', x: 450, y: 312, color: '#0D9488', bg: '#F0FDFA' },
    { name: '8. Conversational AI', desc: 'Chatbots / LLM', x: 755, y: 295, color: '#EA580C', bg: '#FFF7ED' },
  ];

  return (
    <div className="space-y-4">
      {/* Hub-and-Spoke 8 Types of HCI */}
      <div className="rounded-xl border border-emerald-100 bg-gradient-to-br from-emerald-50/40 via-white to-sky-50/40 p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            2A. 8 Types of Human-Computer Interaction (Hub-and-Spoke)
          </span>
          <span className="text-[11px] font-medium text-orange-600">★ Core KTHP Listening/Vocab</span>
        </div>
        <div className="overflow-x-auto pb-1">
          <svg
            viewBox="0 0 900 355"
            className="h-auto min-w-[660px] w-full"
            role="img"
            aria-label="8 Types of HCI around User and Computer Hub"
          >
            {/* Spokes from center (450, 175) */}
            {hciNodes.map((n) => (
              <line
                key={`line-${n.name}`}
                x1="450"
                y1="175"
                x2={n.x}
                y2={n.y}
                stroke={n.color}
                strokeWidth="2"
                strokeDasharray="5 4"
                opacity="0.7"
              />
            ))}

            {/* Central Hub: User <-> Computer */}
            <rect x="330" y="130" width="240" height="90" rx="22" fill="#065F46" stroke="#10B981" strokeWidth="3" />
            <text x="450" y="164" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">
              USER  ↔  COMPUTER
            </text>
            <text x="450" y="186" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#A7F3D0">
              Usability • Accessibility • Feedback
            </text>
            <text x="450" y="204" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#FDE68A">
              3 Pillars of HCI Core
            </text>

            {/* 8 Outer Nodes */}
            {hciNodes.map((n) => (
              <g key={n.name}>
                <rect
                  x={n.x - 95}
                  y={n.y - 26}
                  width="190"
                  height="52"
                  rx="13"
                  fill={n.bg}
                  stroke={n.color}
                  strokeWidth="2"
                />
                <text x={n.x} y={n.y - 4} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0F172A">
                  {n.name}
                </text>
                <text x={n.x} y={n.y + 15} textAnchor="middle" fontSize="11" fontWeight="600" fill={n.color}>
                  {n.desc}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Visual Direct -> Hedged Transformation Card */}
      <div className="rounded-xl border border-orange-200/80 bg-orange-50/40 p-3 sm:p-4">
        <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-orange-700">
          2B. Visual Direct → Hedged Transformation (Công thức Rào đón C1)
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr] md:items-center">
          <div className="rounded-xl border border-rose-200 bg-white p-3">
            <div className="mb-1 text-[11px] font-bold uppercase text-rose-600">✗ Direct / Overgeneralized</div>
            <p className="text-sm font-medium text-slate-700">
              “<span className="rounded bg-rose-100 px-1 font-bold text-rose-700">All</span> voice interfaces{' '}
              <span className="rounded bg-rose-100 px-1 font-bold text-rose-700">completely eliminate</span> user errors.”
            </p>
          </div>
          <div className="flex justify-center">
            <span className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-xs">
              + Hedging →
            </span>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-white p-3">
            <div className="mb-1 text-[11px] font-bold uppercase text-emerald-700">✓ Hedged / Academic C1</div>
            <p className="text-sm font-medium text-slate-700">
              “<span className="rounded bg-emerald-100 px-1 font-bold text-emerald-800">Well-designed</span> voice interfaces{' '}
              <span className="rounded bg-emerald-100 px-1 font-bold text-emerald-800">can potentially reduce</span> user errors.”
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Unit3Diagrams() {
  const pairs = [
    { problem: 'Traffic Congestion & Smog', solution: 'TOD, Metro & Bike Lanes', y: 42 },
    { problem: 'Urban Heat Island (+2–5°C)', solution: 'Green Roofs & Urban Forests', y: 102 },
    { problem: 'High Building Energy / CO₂', solution: 'Net-Zero & Renewable Microgrids', y: 162 },
    { problem: 'Unchecked Urban Sprawl', solution: 'Mixed-Use 15-Minute Compact Cities', y: 222 },
    { problem: 'Waste & Flash Flooding', solution: 'Circular Economy & Sponge Cities', y: 282 },
  ];

  return (
    <div className="rounded-xl border border-emerald-100 bg-gradient-to-br from-rose-50/30 via-white to-emerald-50/40 p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          3. Urban Problems → Sustainable Urban Solutions Flow
        </span>
        <span className="text-[11px] font-medium text-slate-500">Problem–Solution Mapping</span>
      </div>
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 880 330"
          className="h-auto min-w-[640px] w-full"
          role="img"
          aria-label="Urban Problems to Sustainable Urban Solutions Arrow Flow"
        >
          <defs>
            <marker id="u3-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1 L 8 5 L 0 9 z" fill="#10B981" />
            </marker>
          </defs>

          {/* Column Headers */}
          <text x="175" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#BE123C">
            URBANIZATION CHALLENGES
          </text>
          <text x="695" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">
            SUSTAINABLE URBAN SOLUTIONS
          </text>

          {pairs.map((p, idx) => (
            <g key={p.problem}>
              {/* Left Problem Node */}
              <rect x="20" y={p.y - 12} width="315" height="44" rx="12" fill="#FFF1F2" stroke="#FDA4AF" strokeWidth="1.8" />
              <circle cx="44" cy={p.y + 10} r="12" fill="#F43F5E" />
              <text x="44" y={p.y + 14} textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">
                {idx + 1}
              </text>
              <text x="66" y={p.y + 14} fontSize="12.5" fontWeight="700" fill="#881337">
                {p.problem}
              </text>

              {/* Connecting Arrow */}
              <line
                x1="340"
                y1={p.y + 10}
                x2="510"
                y2={p.y + 10}
                stroke="#10B981"
                strokeWidth="2.5"
                markerEnd="url(#u3-arrow)"
              />
              <rect x="385" y={p.y - 2} width="84" height="22" rx="11" fill="#FFF7ED" stroke="#FDBA74" />
              <text x="427" y={p.y + 13} textAnchor="middle" fontSize="10" fontWeight="700" fill="#C2410C">
                MITIGATE
              </text>

              {/* Right Solution Node */}
              <rect x="520" y={p.y - 12} width="340" height="44" rx="12" fill="#ECFDF5" stroke="#34D399" strokeWidth="1.8" />
              <circle cx="544" cy={p.y + 10} r="12" fill="#10B981" />
              <text x="544" y={p.y + 14} textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">
                ✓
              </text>
              <text x="566" y={p.y + 14} fontSize="12.5" fontWeight="700" fill="#065F46">
                {p.solution}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function Unit4Diagrams() {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          4. Visual Comparison: Traditional vs. Modern vs. Contemporary Architecture
        </span>
        <span className="text-[11px] font-medium text-orange-600">★ Core KTHP Listening/Vocab</span>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {/* Traditional */}
        <div className="rounded-xl border border-amber-200 bg-gradient-to-b from-amber-50/60 to-white p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
              Pre-20th Century
            </span>
            <span className="text-xs font-bold text-amber-700">Traditional</span>
          </div>
          <svg viewBox="0 0 220 115" className="mb-2.5 h-24 w-full" role="img" aria-label="Traditional Architecture Silhouette">
            {/* Pitched roof & classical columns */}
            <polygon points="30,45 110,12 190,45" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
            <rect x="40" y="45" width="140" height="58" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
            {/* Columns */}
            <rect x="52" y="45" width="12" height="58" fill="#FCD34D" stroke="#B45309" strokeWidth="1.5" />
            <rect x="92" y="45" width="12" height="58" fill="#FCD34D" stroke="#B45309" strokeWidth="1.5" />
            <rect x="116" y="45" width="12" height="58" fill="#FCD34D" stroke="#B45309" strokeWidth="1.5" />
            <rect x="156" y="45" width="12" height="58" fill="#FCD34D" stroke="#B45309" strokeWidth="1.5" />
            {/* Arched door */}
            <path d="M 98 103 L 98 78 A 12 12 0 0 1 122 78 L 122 103 Z" fill="#D97706" opacity="0.35" stroke="#B45309" strokeWidth="1.5" />
            <line x1="20" y1="103" x2="200" y2="103" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <ul className="space-y-1 text-xs text-slate-700">
            <li>• <strong>Symmetry &amp; Ornamentation</strong> (đối xứng, hoa văn)</li>
            <li>• Pitched roofs, columns, arches</li>
            <li>• Local wood, stone, brick</li>
          </ul>
        </div>

        {/* Modern */}
        <div className="rounded-xl border border-sky-200 bg-gradient-to-b from-sky-50/60 to-white p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-800">
              1920s – 1960s
            </span>
            <span className="text-xs font-bold text-sky-700">Modern</span>
          </div>
          <svg viewBox="0 0 220 115" className="mb-2.5 h-24 w-full" role="img" aria-label="Modern Architecture Minimalist Silhouette">
            {/* Flat roof geometric cantilevered volumes */}
            <rect x="28" y="34" width="115" height="69" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
            <rect x="95" y="18" width="95" height="32" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
            {/* Large horizontal ribbon glass */}
            <rect x="38" y="46" width="95" height="22" fill="#38BDF8" opacity="0.45" stroke="#0369A1" strokeWidth="1.5" />
            <rect x="105" y="25" width="75" height="16" fill="#38BDF8" opacity="0.35" stroke="#0369A1" strokeWidth="1.5" />
            <rect x="143" y="50" width="38" height="53" fill="#F0F9FF" stroke="#0284C7" strokeWidth="2" />
            <line x1="20" y1="103" x2="200" y2="103" stroke="#0369A1" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <ul className="space-y-1 text-xs text-slate-700">
            <li>• <strong>“Form follows function”</strong> &amp; Minimalism</li>
            <li>• Flat roof, clean lines, open floor plan</li>
            <li>• Steel, reinforced concrete &amp; glass</li>
          </ul>
        </div>

        {/* Contemporary */}
        <div className="rounded-xl border border-emerald-200 bg-gradient-to-b from-emerald-50/60 to-white p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
              Late 20th c. – Now
            </span>
            <span className="text-xs font-bold text-emerald-700">Contemporary</span>
          </div>
          <svg viewBox="0 0 220 115" className="mb-2.5 h-24 w-full" role="img" aria-label="Contemporary Sustainable Architecture Silhouette">
            {/* Fluid organic curved eco-building */}
            <path
              d="M 42 103 C 42 52, 68 20, 122 18 C 165 16, 178 48, 176 103 Z"
              fill="#D1FAE5"
              stroke="#059669"
              strokeWidth="2.5"
            />
            {/* Dynamic curved glass ribs */}
            <path d="M 62 103 C 68 58, 92 34, 138 30" fill="none" stroke="#10B981" strokeWidth="2" />
            <path d="M 90 103 C 96 66, 118 46, 162 46" fill="none" stroke="#0EA5E9" strokeWidth="2" />
            <path d="M 122 103 C 128 76, 144 64, 172 68" fill="none" stroke="#10B981" strokeWidth="2" />
            {/* Biophilic greenery accents */}
            <circle cx="58" cy="52" r="8" fill="#10B981" opacity="0.7" />
            <circle cx="164" cy="36" r="7" fill="#34D399" opacity="0.85" />
            <line x1="20" y1="103" x2="200" y2="103" stroke="#047857" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <ul className="space-y-1 text-xs text-slate-700">
            <li>• <strong>Fluid, asymmetrical &amp; parametric</strong></li>
            <li>• Smart eco-tech, solar &amp; green facades</li>
            <li>• Recycled, biophilic sustainable materials</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Unit5Diagrams() {
  const agentSteps = [
    { label: '1. Goal', x: 140, y: 55, color: '#059669', bg: '#ECFDF5' },
    { label: '2. Plan', x: 310, y: 55, color: '#0EA5E9', bg: '#F0F9FF' },
    { label: '3. Tools', x: 480, y: 55, color: '#6366F1', bg: '#EEF2FF' },
    { label: '4. Act', x: 480, y: 145, color: '#FB923C', bg: '#FFF7ED' },
    { label: '5. Check', x: 310, y: 145, color: '#EC4899', bg: '#FDF2F8' },
    { label: '6. Adjust', x: 140, y: 145, color: '#10B981', bg: '#D1FAE5' },
  ];

  return (
    <div className="rounded-xl border border-emerald-100 bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          5. Simple Chatbot (1-Step) vs. Agentic AI Autonomous Loop
        </span>
        <span className="text-[11px] font-medium text-slate-500">Goal → Plan → Tools → Act → Check → Adjust</span>
      </div>
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 900 220"
          className="h-auto min-w-[680px] w-full"
          role="img"
          aria-label="Simple Chatbot versus Agentic AI 6-step loop diagram"
        >
          <defs>
            <marker id="u5-arrow-slate" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 8 5 L 0 9 z" fill="#64748B" />
            </marker>
            <marker id="u5-arrow-em" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 8 5 L 0 9 z" fill="#10B981" />
            </marker>
          </defs>

          {/* Left Box: Simple Chatbot */}
          <rect x="12" y="14" width="275" height="192" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <text x="150" y="40" textAnchor="middle" fontSize="13" fontWeight="800" fill="#334155">
            SIMPLE CHATBOT (1-STEP)
          </text>
          <rect x="60" y="60" width="180" height="36" rx="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          <text x="150" y="82" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">
            User Prompt
          </text>
          <line x1="150" y1="98" x2="150" y2="124" stroke="#64748B" strokeWidth="2.5" markerEnd="url(#u5-arrow-slate)" />
          <rect x="60" y="130" width="180" height="36" rx="10" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
          <text x="150" y="152" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">
            Single Text Reply
          </text>
          <text x="150" y="190" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#64748B">
            Passive • No Tools • No Self-Check
          </text>

          {/* Right Box: Agentic AI Loop */}
          <g transform="translate(310, 0)">
            <rect x="0" y="14" width="578" height="192" rx="16" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
            <text x="289" y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#065F46">
              AGENTIC AI (AUTONOMOUS 6-STEP LOOP)
            </text>

            {/* Arrows connecting 1->2->3->4->5->6->2 */}
            <line x1="205" y1="73" x2="242" y2="73" stroke="#10B981" strokeWidth="2.5" markerEnd="url(#u5-arrow-em)" />
            <line x1="375" y1="73" x2="412" y2="73" stroke="#10B981" strokeWidth="2.5" markerEnd="url(#u5-arrow-em)" />
            <line x1="480" y1="95" x2="480" y2="121" stroke="#10B981" strokeWidth="2.5" markerEnd="url(#u5-arrow-em)" />
            <line x1="415" y1="145" x2="378" y2="145" stroke="#10B981" strokeWidth="2.5" markerEnd="url(#u5-arrow-em)" />
            <line x1="245" y1="145" x2="208" y2="145" stroke="#10B981" strokeWidth="2.5" markerEnd="url(#u5-arrow-em)" />
            <path
              d="M 140 124 L 140 100"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeDasharray="4 3"
              markerEnd="url(#u5-arrow-em)"
            />

            {agentSteps.map((s) => (
              <g key={s.label}>
                <rect
                  x={s.x - 65}
                  y={s.y - 2}
                  width="130"
                  height="40"
                  rx="11"
                  fill={s.bg}
                  stroke={s.color}
                  strokeWidth="2"
                />
                <text x={s.x} y={s.y + 22} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0F172A">
                  {s.label}
                </text>
              </g>
            ))}

            <text x="289" y="198" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">
              Human-in-the-Loop Oversight • Tool Execution • Iterative Self-Correction
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

function Unit6Diagrams() {
  const waterfallSteps = [
    { n: '1', label: 'Requirements', x: 24, y: 42, color: '#0EA5E9' },
    { n: '2', label: 'Design', x: 74, y: 78, color: '#6366F1' },
    { n: '3', label: 'Implementation', x: 124, y: 114, color: '#10B981' },
    { n: '4', label: 'Verification', x: 174, y: 150, color: '#FB923C' },
    { n: '5', label: 'Maintenance', x: 224, y: 186, color: '#059669' },
  ];

  const clearBlocks = [
    { letter: 'C', title: 'Context', sub: 'Project / Sprint', color: 'bg-emerald-600', soft: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
    { letter: 'L', title: 'Latest Progress', sub: 'Completed Work', color: 'bg-sky-600', soft: 'bg-sky-50 border-sky-200 text-sky-900' },
    { letter: 'E', title: 'Expectations', sub: 'Next Steps & ETA', color: 'bg-indigo-600', soft: 'bg-indigo-50 border-indigo-200 text-indigo-900' },
    { letter: 'A', title: 'Ask / Blockers', sub: 'Help Needed', color: 'bg-orange-500', soft: 'bg-orange-50 border-orange-200 text-orange-900' },
    { letter: 'R', title: 'Risks', sub: 'Impact & Mitigation', color: 'bg-rose-600', soft: 'bg-rose-50 border-rose-200 text-rose-900' },
  ];

  return (
    <div className="space-y-4">
      {/* Waterfall vs Agile/Scrum Sprint */}
      <div className="rounded-xl border border-emerald-100 bg-gradient-to-br from-sky-50/30 via-white to-emerald-50/40 p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            6A. Waterfall (5 Linear Stages) vs. Agile / Scrum Sprint Cycle
          </span>
          <span className="text-[11px] font-medium text-orange-600">★ Core KTHP Listening/Vocab</span>
        </div>
        <div className="overflow-x-auto pb-1">
          <svg
            viewBox="0 0 900 245"
            className="h-auto min-w-[680px] w-full"
            role="img"
            aria-label="Waterfall 5 linear stages alongside Agile Scrum Sprint circular loop"
          >
            <defs>
              <marker id="u6-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 8 5 L 0 9 z" fill="#10B981" />
              </marker>
            </defs>

            {/* Left Panel: Waterfall */}
            <rect x="10" y="10" width="420" height="225" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
            <text x="220" y="32" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1E293B">
              WATERFALL (LINEAR 5-STAGE)
            </text>
            {waterfallSteps.map((st, idx) => (
              <g key={st.label}>
                <rect x={st.x} y={st.y} width="175" height="30" rx="8" fill="#FFFFFF" stroke={st.color} strokeWidth="2" />
                <circle cx={st.x + 16} cy={st.y + 15} r="10" fill={st.color} />
                <text x={st.x + 16} y={st.y + 19} textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFFFFF">
                  {st.n}
                </text>
                <text x={st.x + 34} y={st.y + 19} fontSize="12" fontWeight="700" fill="#0F172A">
                  {st.label}
                </text>
                {idx < waterfallSteps.length - 1 && (
                  <path
                    d={`M ${st.x + 175} ${st.y + 15} L ${st.x + 190} ${st.y + 15} L ${st.x + 190} ${st.y + 36}`}
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="2"
                  />
                )}
              </g>
            ))}

            {/* Right Panel: Agile / Scrum Sprint Loop */}
            <rect x="450" y="10" width="440" height="225" rx="16" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.8" />
            <text x="670" y="32" textAnchor="middle" fontSize="13" fontWeight="800" fill="#065F46">
              AGILE / SCRUM SPRINT CYCLE (1–4 WEEKS)
            </text>

            {/* Circular Sprint ring */}
            <circle cx="670" cy="134" r="68" fill="none" stroke="#10B981" strokeWidth="4" strokeDasharray="10 6" />
            <circle cx="670" cy="134" r="38" fill="#FFFFFF" stroke="#34D399" strokeWidth="2" />
            <text x="670" y="130" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#065F46">
              SPRINT
            </text>
            <text x="670" y="146" textAnchor="middle" fontSize="10" fontWeight="600" fill="#047857">
              Daily Stand-up
            </text>

            {/* 4 Cycle Nodes */}
            <rect x="605" y="46" width="130" height="28" rx="9" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2" />
            <text x="670" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0369A1">1. Sprint Planning</text>

            <rect x="742" y="120" width="132" height="28" rx="9" fill="#FFFFFF" stroke="#10B981" strokeWidth="2" />
            <text x="808" y="138" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">2. Build &amp; Test</text>

            <rect x="605" y="194" width="130" height="28" rx="9" fill="#FFFFFF" stroke="#FB923C" strokeWidth="2" />
            <text x="670" y="212" textAnchor="middle" fontSize="11" fontWeight="800" fill="#C2410C">3. Sprint Review</text>

            <rect x="466" y="120" width="132" height="28" rx="9" fill="#FFFFFF" stroke="#6366F1" strokeWidth="2" />
            <text x="532" y="138" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4338CA">4. Retrospective</text>
          </svg>
        </div>
      </div>

      {/* 5-Block C-L-E-A-R Update Framework Strip */}
      <div className="rounded-xl border border-emerald-100 bg-white p-3 sm:p-4">
        <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-orange-600">
          6B. 5-Block C-L-E-A-R Status Update Framework
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
          {clearBlocks.map((b) => (
            <div key={b.letter} className={`flex items-center gap-2.5 rounded-xl border p-2.5 sm:flex-col sm:text-center ${b.soft}`}>
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base font-black text-white shadow-xs ${b.color}`}>
                {b.letter}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold leading-tight">{b.title}</div>
                <div className="text-[11px] opacity-80">{b.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function UnitTheoryDiagrams({ unit }: UnitTheoryDiagramsProps) {
  switch (unit) {
    case 1:
      return <Unit1Diagrams />;
    case 2:
      return <Unit2Diagrams />;
    case 3:
      return <Unit3Diagrams />;
    case 4:
      return <Unit4Diagrams />;
    case 5:
      return <Unit5Diagrams />;
    case 6:
      return <Unit6Diagrams />;
    default:
      return <Unit1Diagrams />;
  }
}
