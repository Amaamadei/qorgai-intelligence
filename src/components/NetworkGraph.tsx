'use client';

import { useEffect, useMemo, useState } from 'react';
import ReactFlow, { 
  Node, 
  Edge, 
  Background, 
  Controls, 
  useNodesInitialized,
  addEdge,
  Connection,
  NodeTypes,
  EdgeTypes,
} from 'reactflow';
import 'reactflow/dist/style.css';
import type { Case } from '@/types/case';
import { getCategoryColor, getPriorityColor, getCategoryLabel, getPriorityLabel } from '@/lib/analytics';
import { getSimilarCases } from '@/data/cases';

interface NetworkGraphProps {
  cases: Case[];
  selectedCaseId: string | null;
  onCaseClick: (caseId: string) => void;
}

const nodeTypes: NodeTypes = {};
const edgeTypes: EdgeTypes = {};

function CaseNode({ data }: { data: { case: Case; selected: boolean } }) {
  const { case: c, selected } = data;
  const color = getCategoryColor(c.category);
  
  return (
    <div
      className={`case-node p-3 rounded-lg min-w-[180px] max-w-[220px] transition-all duration-200 ${
        selected ? 'ring-2' : ''
      }`}
      style={{
        backgroundColor: 'var(--card)',
        borderColor: selected ? color : 'var(--border)',
        borderWidth: selected ? '2px' : '1px',
        boxShadow: selected ? `0 0 12px ${color}60` : 'none',
      }}
    >
      <div className="flex items-start gap-2 mb-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}20` }}>
          <svg className="w-4 h-4" style={{ color }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {c.category === 'water' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M18.07 5.93l1.41-1.41" />}
            {c.category === 'lighting' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />}
            {c.category === 'roads' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343M13.949 14.949A8 8 0 0010.051 11.051m12.728 0A8 8 0 013.272 11.051m12.728 3.898A8 8 0 013.272 18.657m0-7.606A8 8 0 0010.051 7.343" />}
            {c.category === 'waste' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11l-7 7-7-7M12 3v18M8 11h8" />}
            {c.category === 'infrastructure' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />}
            {c.category === 'other' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />}
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{c.title}</p>
          <div className="flex items-center gap-1 mt-1">
            <span className="px-1.5 py-0.5 text-xs rounded" style={{ backgroundColor: `${color}20`, color }}>
              {getCategoryLabel(c.category)}
            </span>
            <span className="px-1.5 py-0.5 text-xs rounded" style={{ backgroundColor: `${getPriorityColor(c.priority)}20`, color: getPriorityColor(c.priority) }}>
              {getPriorityLabel(c.priority)}
            </span>
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground line-clamp-2">{c.description}</p>
      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
          {c.district}
        </span>
      </div>
    </div>
  );
}

export function NetworkGraph({ cases, selectedCaseId, onCaseClick }: NetworkGraphProps) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const initialized = useNodesInitialized();

  useEffect(() => {
    if (!selectedCaseId) {
      setNodes([]);
      setEdges([]);
      return;
    }

    const selectedCase = cases.find(c => c.id === selectedCaseId);
    if (!selectedCase) return;

    const similarCases = getSimilarCases(selectedCaseId, 8);
    const allCases = [selectedCase, ...similarCases];

    const newNodes: Node[] = allCases.map((c, index) => ({
      id: c.id,
      type: 'case',
      position: {
        x: index === 0 ? 0 : Math.cos((index * 2 * Math.PI) / Math.max(allCases.length - 1, 1)) * 280,
        y: index === 0 ? 0 : Math.sin((index * 2 * Math.PI) / Math.max(allCases.length - 1, 1)) * 180,
      },
      data: { case: c, selected: c.id === selectedCaseId },
      draggable: true,
    }));

    const newEdges: Edge[] = similarCases.map((c, index) => ({
      id: `edge-${selectedCaseId}-${c.id}`,
      source: selectedCaseId,
      target: c.id,
      type: 'smoothstep',
      style: { stroke: getCategoryColor(selectedCase.category), strokeWidth: 1.5 },
      animated: true,
      data: { relationship: getRelationshipReason(selectedCase, c) },
    }));

    setNodes(newNodes);
    setEdges(newEdges);
  }, [selectedCaseId, cases]);

  const onConnect = (connection: Connection) => {
    setEdges(eds => addEdge({ ...connection, type: 'smoothstep', animated: true }, eds));
  };

  if (!selectedCaseId) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-background">
        <div className="text-center text-muted-foreground p-8">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12a1 1 0 100-2 1 1 0 000 2zm9 3a1 1 0 100-2 1 1 0 000 2z" />
          </svg>
          <p>Выберите обращение, чтобы увидеть возможные связи</p>
          <p className="text-sm mt-1">Нажмите на карточку в списке или точку на карте</p>
        </div>
      </div>
    );
  }

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onConnect={onConnect}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      fitView={initialized}
      onNodeClick={(_event, node) => onCaseClick(node.id)}
      className="w-full h-full"
      attributionPosition="bottom-left"
    >
      <Background color="var(--border)" gap={16} />
      <Controls />
    </ReactFlow>
  );
}

function getRelationshipReason(c1: Case, c2: Case): string {
  const reasons: string[] = [];
  if (c1.category === c2.category) reasons.push('Одна категория');
  if (c1.district === c2.district) reasons.push('Один район');
  if (c1.priority === c2.priority) reasons.push('Один приоритет');
  
  const words1 = new Set(c1.description.toLowerCase().split(/\s+/).filter(w => w.length > 4));
  const words2 = new Set(c2.description.toLowerCase().split(/\s+/).filter(w => w.length > 4));
  const common = [...words1].filter(w => words2.has(w));
  if (common.length > 0) reasons.push(`Общие слова: ${common.slice(0, 3).join(', ')}`);
  
  return reasons.join(' • ') || 'Возможная связь';
}
