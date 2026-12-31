import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CONCEPT_EDGES, CONCEPT_NODES } from '../data';
import { TopicId } from '../types/dbms';

interface ConceptMapProps {
  onOpenTopic: (topicId: TopicId) => void;
}

const NODE_W = 148;
const NODE_H = 52;

const GROUP_STYLES = {
  design: { fill: '#FFFFFF', stroke: '#CBD5E1', tag: 'Data Modeling' },
  query: { fill: '#FFFFFF', stroke: '#93C5FD', tag: 'Query Languages' },
  theory: { fill: '#EFF6FF', stroke: '#1D4ED8', tag: 'Schema Theory' },
  storage: { fill: '#FFFFFF', stroke: '#CBD5E1', tag: 'Physical Storage' },
  tx: { fill: '#FFFFFF', stroke: '#94A3B8', tag: 'Transactions' },
};

export function ConceptMap({ onOpenTopic }: ConceptMapProps) {
  const [selectedId, setSelectedId] = useState<TopicId>('fds-normalization');

  const selectedNode = CONCEPT_NODES.find((n) => n.id === selectedId) ?? CONCEPT_NODES[0];
  const relatedEdges = CONCEPT_EDGES.filter(
    (e) => e.from === selectedId || e.to === selectedId
  );

  const nodeById = new Map(CONCEPT_NODES.map((n) => [n.id, n]));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="overflow-x-auto rounded-xl border border-[#E2E6EC] bg-white p-4 lg:col-span-8">
        <svg
          viewBox="0 0 800 440"
          className="h-auto w-full min-w-[620px]"
          role="img"
          aria-label="Interactive DBMS concept dependency map showing links across all 9 syllabus topics"
        >
          <defs>
            <marker
              id="edge-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#94A3B8" />
            </marker>
            <marker
              id="edge-arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#1D4ED8" />
            </marker>
          </defs>

          {/* Subtle layer guide labels */}
          <text x="20" y="34" fill="#64748B" fontSize="11" fontWeight="600">
            Design &amp; Schema Theory
          </text>
          <text x="20" y="176" fill="#64748B" fontSize="11" fontWeight="600">
            Query Languages
          </text>
          <text x="20" y="314" fill="#64748B" fontSize="11" fontWeight="600">
            Storage &amp; Execution
          </text>

          {/* Edges */}
          {CONCEPT_EDGES.map((edge) => {
            const from = nodeById.get(edge.from);
            const to = nodeById.get(edge.to);
            if (!from || !to) return null;

            const isActive = edge.from === selectedId || edge.to === selectedId;
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const dist = Math.hypot(dx, dy) || 1;
            const ux = dx / dist;
            const uy = dy / dist;

            // Trim line ends outside node bounding boxes smoothly
            const x1 = from.x + ux * (Math.abs(ux) > Math.abs(uy) ? NODE_W / 2 + 2 : NODE_H / 2 + 4);
            const y1 = from.y + uy * (Math.abs(ux) > Math.abs(uy) ? NODE_H / 2 + 2 : NODE_H / 2 + 4);
            const x2 = to.x - ux * (Math.abs(ux) > Math.abs(uy) ? NODE_W / 2 + 6 : NODE_H / 2 + 8);
            const y2 = to.y - uy * (Math.abs(ux) > Math.abs(uy) ? NODE_H / 2 + 2 : NODE_H / 2 + 8);

            return (
              <g key={`${edge.from}-${edge.to}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isActive ? '#1D4ED8' : '#CBD5E1'}
                  strokeWidth={isActive ? 2 : 1.25}
                  markerEnd={isActive ? 'url(#edge-arrow-active)' : 'url(#edge-arrow)'}
                />
              </g>
            );
          })}

          {/* Nodes */}
          {CONCEPT_NODES.map((node) => {
            const isSelected = node.id === selectedId;
            const isNeighbor = relatedEdges.some(
              (e) => e.from === node.id || e.to === node.id
            );
            const style = GROUP_STYLES[node.group];

            return (
              <g
                key={node.id}
                transform={`translate(${node.x - NODE_W / 2}, ${node.y - NODE_H / 2})`}
                onClick={() => setSelectedId(node.id)}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${node.label} connections`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx="8"
                  fill={isSelected ? '#1D4ED8' : isNeighbor ? '#EFF6FF' : style.fill}
                  stroke={isSelected ? '#1E40AF' : isNeighbor ? '#60A5FA' : style.stroke}
                  strokeWidth={isSelected ? 2 : 1.25}
                />
                <text
                  x={NODE_W / 2}
                  y={23}
                  textAnchor="middle"
                  fill={isSelected ? '#FFFFFF' : '#0F172A'}
                  fontSize="12.5"
                  fontWeight="600"
                >
                  {node.label}
                </text>
                <text
                  x={NODE_W / 2}
                  y={40}
                  textAnchor="middle"
                  fill={isSelected ? '#DBEAFE' : '#64748B'}
                  fontSize="10"
                >
                  {style.tag}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Topic Detail Panel */}
      <aside className="flex flex-col justify-between rounded-xl border border-[#E2E6EC] bg-white p-5 lg:col-span-4">
        <div>
          <p className="text-xs font-medium text-[#64748B]">Selected Topic</p>
          <h3 className="font-display mt-1 text-xl font-semibold text-[#0F172A]">
            {selectedNode.label}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">
            {selectedNode.summary}
          </p>

          <div className="mt-5 border-t border-[#E2E6EC] pt-4">
            <p className="text-xs font-semibold text-[#0F172A]">
              Connected Exam Relationships ({relatedEdges.length})
            </p>
            <ul className="mt-3 space-y-3">
              {relatedEdges.map((edge) => {
                const otherId = edge.from === selectedId ? edge.to : edge.from;
                const other = nodeById.get(otherId);
                const direction = edge.from === selectedId ? 'Leads to' : 'Builds on';
                return (
                  <li
                    key={`${edge.from}-${edge.to}`}
                    className="border-b border-[#F1F5F9] pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(otherId)}
                      className="text-left text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      {direction} {other?.label}: {edge.label}
                    </button>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#4A5568]">
                      {edge.detail}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenTopic(selectedId)}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
        >
          Open Master Notes
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </aside>
    </div>
  );
}
