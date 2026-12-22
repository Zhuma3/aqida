import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  Maximize2,
  Minimize2,
  MousePointer2,
  PenTool,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { BoardDiagram, BoardNode, Lesson } from '../types/lesson';

interface IntellectualBoardProps {
  lesson: Lesson;
  onAskTutor: (prompt: string) => void;
}

interface StrokePath {
  id: string;
  color: string;
  points: { x: number; y: number }[];
}

const TONE_COLORS: Record<
  BoardNode['tone'],
  { fill: string; stroke: string; badge: string; text: string }
> = {
  emerald: {
    fill: 'rgba(25, 81, 64, 0.10)',
    stroke: '#195140',
    badge: '#195140',
    text: 'var(--ink-primary)'
  },
  gold: {
    fill: 'rgba(166, 114, 43, 0.13)',
    stroke: '#a6722b',
    badge: '#a6722b',
    text: 'var(--ink-primary)'
  },
  crimson: {
    fill: 'rgba(143, 45, 45, 0.10)',
    stroke: '#8f2d2d',
    badge: '#8f2d2d',
    text: 'var(--ink-primary)'
  },
  sapphire: {
    fill: 'rgba(34, 75, 112, 0.10)',
    stroke: '#224b70',
    badge: '#224b70',
    text: 'var(--ink-primary)'
  },
  ink: {
    fill: 'var(--bg-surface)',
    stroke: 'var(--ink-primary)',
    badge: 'var(--ink-primary)',
    text: 'var(--ink-primary)'
  },
  muted: {
    fill: 'var(--bg-muted)',
    stroke: 'var(--border-strong)',
    badge: 'var(--ink-muted)',
    text: 'var(--ink-primary)'
  }
};

export const IntellectualBoard: React.FC<IntellectualBoardProps> = ({
  lesson,
  onAskTutor
}) => {
  const [diagramId, setDiagramId] = useState<string>(lesson.diagrams[0].id);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(lesson.diagrams[0].maxSteps);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    lesson.diagrams[0].nodes[0]?.id ?? null
  );
  const [tool, setTool] = useState<'select' | 'draw'>('select');
  const [penColor, setPenColor] = useState<string>('#8f2d2d');
  const [strokes, setStrokes] = useState<StrokePath[]>([]);
  const [activeStroke, setActiveStroke] = useState<StrokePath | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const diagram: BoardDiagram =
    lesson.diagrams.find((d) => d.id === diagramId) ?? lesson.diagrams[0];

  const handleSelectDiagram = (id: string) => {
    const target = lesson.diagrams.find((d) => d.id === id) ?? lesson.diagrams[0];
    setDiagramId(id);
    setCurrentStep(target.maxSteps);
    setSelectedNodeId(target.nodes[0]?.id ?? null);
    setStrokes([]);
  };

  const visibleNodes = diagram.nodes.filter((n) => n.step <= currentStep);
  const visibleEdges = diagram.edges.filter((e) => e.step <= currentStep);
  const selectedNode =
    diagram.nodes.find((n) => n.id === selectedNodeId) ?? visibleNodes[0] ?? null;

  const getSvgCoords = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const scaleX = 960 / rect.width;
    const scaleY = 470 / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (tool !== 'draw') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getSvgCoords(e);
    setActiveStroke({
      id: `st-${Date.now()}`,
      color: penColor,
      points: [pt]
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (tool !== 'draw' || !activeStroke) return;
    const pt = getSvgCoords(e);
    setActiveStroke((prev) =>
      prev ? { ...prev, points: [...prev.points, pt] } : null
    );
  };

  const handlePointerUp = () => {
    if (tool !== 'draw' || !activeStroke) return;
    if (activeStroke.points.length > 1) {
      setStrokes((prev) => [...prev, activeStroke]);
    }
    setActiveStroke(null);
  };

  const renderPathD = (points: { x: number; y: number }[]) =>
    points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  return (
    <div className={`board-shell ${isFullscreen ? 'fullscreen' : ''}`}>
      {/* Board Toolbar */}
      <div className="board-toolbar">
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {lesson.diagrams.map((d, idx) => (
            <button
              key={d.id}
              onClick={() => handleSelectDiagram(d.id)}
              className={`btn btn-sm ${diagram.id === d.id ? 'btn-primary' : ''}`}
            >
              <span>الخريطة {idx + 1}:</span>
              <span>{d.title.split(':')[0]}</span>
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          {/* Teacher Step-by-step Reveal Controls */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              background: 'var(--bg-muted)',
              padding: '0.2rem 0.4rem',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <button
              className="btn btn-sm btn-ghost"
              disabled={currentStep <= 1}
              onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
              title="الخطوة السابقة في العرض التدريجي"
            >
              <ChevronRight size={15} />
            </button>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, padding: '0 0.35rem' }}>
              العرض التدريجي: {currentStep} / {diagram.maxSteps}
            </span>
            <button
              className="btn btn-sm btn-ghost"
              disabled={currentStep >= diagram.maxSteps}
              onClick={() => setCurrentStep((s) => Math.min(diagram.maxSteps, s + 1))}
              title="الخطوة التالية"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              className="btn btn-sm btn-ghost"
              onClick={() => setCurrentStep(1)}
              title="إعادة العرض من الخطوة الأولى للمجلس"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          {/* Pointer / Drawing Pen */}
          <button
            className={`btn btn-sm ${tool === 'select' ? 'btn-primary' : ''}`}
            onClick={() => setTool('select')}
            title="وضع التحديد وفتح المفاهيم"
          >
            <MousePointer2 size={15} />
            تحديد
          </button>
          <button
            className={`btn btn-sm ${tool === 'draw' ? 'btn-gold' : ''}`}
            onClick={() => setTool('draw')}
            title="قلم السبورة للرسم والتعليق المباشر"
          >
            <PenTool size={15} />
            قلم الشرح
          </button>

          {tool === 'draw' && (
            <div style={{ display: 'inline-flex', gap: '0.25rem', alignItems: 'center' }}>
              {['#8f2d2d', '#195140', '#a6722b', '#224b70'].map((c) => (
                <button
                  key={c}
                  onClick={() => setPenColor(c)}
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '999px',
                    background: c,
                    border: penColor === c ? '2px solid var(--ink-primary)' : '1px solid transparent',
                    cursor: 'pointer'
                  }}
                  title="لون القلم"
                />
              ))}
            </div>
          )}

          {strokes.length > 0 && (
            <button
              className="btn btn-sm"
              onClick={() => setStrokes([])}
              title="مسح رسوم القلم"
            >
              <Eraser size={15} />
              مسح
            </button>
          )}

          <button
            className="btn btn-sm btn-primary"
            onClick={() => setIsFullscreen((v) => !v)}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            {isFullscreen ? 'إنهاء ملء الشاشة' : 'وضع السبورة الكاملة'}
          </button>
        </div>
      </div>

      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h2 className="card-title" style={{ fontFamily: 'var(--font-matn)', fontSize: '1.45rem' }}>
            {diagram.title}
          </h2>
          <p className="card-subtitle">
            {diagram.subtitle} — {diagram.summary}
          </p>
        </div>
        <span className="pill pill-emerald">
          {tool === 'draw' ? 'وضع القلم نشط: ارسم مباشرة على السبورة' : 'انقر على أي عقدة لاستعراض تفصيلها'}
        </span>
      </div>

      {/* Main Board Stage + Node Inspector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isFullscreen ? 'minmax(0, 1fr) 330px' : 'minmax(0, 1.8fr) minmax(280px, 0.85fr)',
          gap: '1rem',
          alignItems: 'stretch'
        }}
      >
        <div className="board-stage">
          <svg
            ref={svgRef}
            className="board-svg"
            viewBox="0 0 960 470"
            preserveAspectRatio="xMidYMid meet"
            style={{ cursor: tool === 'draw' ? 'crosshair' : 'default' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          >
            <defs>
              <marker
                id="arrow-emerald"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#195140" />
              </marker>
              <marker
                id="arrow-crimson"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#8f2d2d" />
              </marker>
              <marker
                id="arrow-gold"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#a6722b" />
              </marker>
              <marker
                id="arrow-sapphire"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#224b70" />
              </marker>
            </defs>

            {/* Edges */}
            {visibleEdges.map((edge) => {
              const from = diagram.nodes.find((n) => n.id === edge.from);
              const to = diagram.nodes.find((n) => n.id === edge.to);
              if (!from || !to) return null;

              const x1 = from.x;
              const y1 = from.y + 38;
              const x2 = to.x;
              const y2 = to.y - 36;
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;
              const tone = edge.tone ?? 'emerald';
              const strokeColor =
                tone === 'crimson'
                  ? '#8f2d2d'
                  : tone === 'gold'
                  ? '#a6722b'
                  : tone === 'sapphire'
                  ? '#224b70'
                  : '#195140';

              return (
                <g key={edge.id}>
                  <path
                    d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2.2"
                    strokeDasharray={edge.style === 'dashed' ? '7 5' : undefined}
                    markerEnd={`url(#arrow-${tone === 'ink' ? 'emerald' : tone})`}
                    opacity={0.85}
                  />
                  {edge.label && (
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x="-58"
                        y="-13"
                        width="116"
                        height="24"
                        rx="12"
                        fill="var(--bg-surface)"
                        stroke={strokeColor}
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="600"
                        fill={strokeColor}
                        style={{ fontFamily: 'var(--font-ui)' }}
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Concept Nodes */}
            {visibleNodes.map((node) => {
              const w = node.width ?? 230;
              const h = 76;
              const colors = TONE_COLORS[node.tone];
              const isSelected = selectedNode?.id === node.id;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x - w / 2}, ${node.y - h / 2})`}
                  onClick={() => {
                    if (tool === 'select') setSelectedNodeId(node.id);
                  }}
                  style={{ cursor: tool === 'select' ? 'pointer' : 'crosshair' }}
                >
                  <rect
                    width={w}
                    height={h}
                    rx="14"
                    fill="var(--bg-surface)"
                    stroke={colors.stroke}
                    strokeWidth={isSelected ? 3 : 1.7}
                    filter={isSelected ? 'drop-shadow(0 6px 14px rgba(0,0,0,0.12))' : undefined}
                  />
                  <rect
                    width={w}
                    height={h}
                    rx="14"
                    fill={colors.fill}
                    pointerEvents="none"
                  />
                  <text
                    x={w / 2}
                    y="32"
                    textAnchor="middle"
                    fontSize="15"
                    fontWeight="700"
                    fill="var(--ink-primary)"
                    style={{ fontFamily: 'var(--font-ui)' }}
                  >
                    {node.label}
                  </text>
                  {node.sublabel && (
                    <text
                      x={w / 2}
                      y="55"
                      textAnchor="middle"
                      fontSize="12"
                      fill={colors.stroke}
                      fontWeight="500"
                      style={{ fontFamily: 'var(--font-ui)' }}
                    >
                      {node.sublabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Teacher Freehand Ink Layer */}
            {strokes.map((st) => (
              <path
                key={st.id}
                d={renderPathD(st.points)}
                fill="none"
                stroke={st.color}
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.88"
              />
            ))}
            {activeStroke && (
              <path
                d={renderPathD(activeStroke.points)}
                fill="none"
                stroke={activeStroke.color}
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
        </div>

        {/* Selected Node Details Card */}
        <aside className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
          {selectedNode ? (
            <div>
              <span className="pill pill-gold">الخطوة {selectedNode.step} في العرض</span>
              <h3 className="card-title" style={{ marginTop: '0.55rem', fontSize: '1.15rem' }}>
                {selectedNode.label}
              </h3>
              {selectedNode.sublabel && (
                <p style={{ margin: '0.25rem 0 0.75rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--emerald)' }}>
                  {selectedNode.sublabel}
                </p>
              )}
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
                {selectedNode.description}
              </p>
              {selectedNode.example && (
                <div className="callout callout-emerald" style={{ marginTop: '0.85rem' }}>
                  <span>
                    <strong>مثال:</strong> {selectedNode.example}
                  </span>
                </div>
              )}

              {selectedNode.termId && lesson.glossary[selectedNode.termId] && (
                <div
                  style={{
                    marginTop: '0.95rem',
                    padding: '0.85rem',
                    borderRadius: '10px',
                    background: 'var(--bg-muted)',
                    fontSize: '0.85rem'
                  }}
                >
                  <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>
                    ربط بالمصطلح المحقق: {lesson.glossary[selectedNode.termId].term}
                  </div>
                  <div style={{ color: 'var(--ink-secondary)' }}>
                    {lesson.glossary[selectedNode.termId].shortDef}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p style={{ color: 'var(--ink-muted)' }}>اختر عقدة على السبورة لعرض تفصيلها.</p>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button
              className="btn btn-gold"
              onClick={() =>
                onAskTutor(
                  `اشرح لي هذه العقدة من السبورة العلمية: «${selectedNode?.label ?? diagram.title}» وعلاقتها ببقية الخريطة.`
                )
              }
            >
              <Sparkles size={15} />
              استفسر عن هذه العقدة
            </button>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', textAlign: 'center' }}>
              نصيحة للمعلّم: استخدم «العرض التدريجي» و«قلم الشرح» لبناء الخريطة أمام الطلاب خطوةً بخطوة.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
