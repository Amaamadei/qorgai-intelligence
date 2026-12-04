'use client';

import { useMemo } from 'react';
import ReactFlow, { Background, Controls, MiniMap, type Edge, type Node, type NodeTypes } from 'reactflow';
import 'reactflow/dist/style.css';
import type { Case } from '@/types/case';
import { getCategoryColor, getCategoryLabel, getPriorityColor, getPriorityLabel } from '@/lib/analytics';
import { getSimilarCases } from '@/data/cases';

interface NetworkGraphProps {
  cases: Case[];
  selectedCaseId: string | null;
  onCaseClick: (caseId: string) => void;
}

interface CaseNodeData {
  case: Case;
  selected: boolean;
}

function CaseNode({ data }: { data: CaseNodeData }) {
  const { case: item, selected } = data;
  const color = getCategoryColor(item.category);

  return (
    <div className={`w-[220px] rounded border bg-card px-3 py-2.5 shadow-lg ${selected ? 'border-primary ring-1 ring-primary' : 'border-border'}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-muted-foreground">{item.id}</span>
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      </div>
      <p className="line-clamp-2 text-xs font-medium leading-5 text-foreground">{item.title}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        <span className="rounded-sm px-1.5 py-0.5 text-[10px]" style={{ color, backgroundColor: `${color}20` }}>{getCategoryLabel(item.category)}</span>
        <span className="rounded-sm px-1.5 py-0.5 text-[10px]" style={{ color: getPriorityColor(item.priority), backgroundColor: `${getPriorityColor(item.priority)}20` }}>{getPriorityLabel(item.priority)}</span>
      </div>
      <p className="mt-2 truncate text-[10px] text-muted-foreground">{item.district}</p>
    </div>
  );
}

const nodeTypes: NodeTypes = { case: CaseNode };

export function NetworkGraph({ cases, selectedCaseId, onCaseClick }: NetworkGraphProps) {
  const activeCaseId = selectedCaseId ?? cases[0]?.id ?? null;
  const activeCase = cases.find(item => item.id === activeCaseId) ?? null;

  const relatedCases = useMemo(() => {
    if (!activeCaseId) return [];
    const available = new Set(cases.map(item => item.id));
    return getSimilarCases(activeCaseId, 8).filter(item => available.has(item.id));
  }, [activeCaseId, cases]);

  const nodes = useMemo<Node<CaseNodeData>[]>(() => {
    if (!activeCase) return [];
    const graphCases = [activeCase, ...relatedCases];
    return graphCases.map((item, index) => {
      const angle = (Math.max(index, 1) * 2 * Math.PI) / Math.max(graphCases.length - 1, 1);
      return {
        id: item.id,
        type: 'case',
        position: index === 0 ? { x: 0, y: 0 } : { x: Math.cos(angle) * 360, y: Math.sin(angle) * 250 },
        data: { case: item, selected: item.id === activeCase.id },
        draggable: true,
      };
    });
  }, [activeCase, relatedCases]);

  const edges = useMemo<Edge[]>(() => {
    if (!activeCase) return [];
    return relatedCases.map(item => ({
      id: `${activeCase.id}-${item.id}`,
      source: activeCase.id,
      target: item.id,
      type: 'smoothstep',
      label: getRelationshipReason(activeCase, item),
      labelStyle: { fill: '#9ca3af', fontSize: 10 },
      labelBgStyle: { fill: '#1c1e21' },
      style: { stroke: getCategoryColor(activeCase.category), strokeWidth: 1.5 },
    }));
  }, [activeCase, relatedCases]);

  if (cases.length === 0) {
    return <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Нет обращений для построения связей.</div>;
  }

  return (
    <div className="h-full min-h-[520px] w-full bg-background">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground">Связанные обращения</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Связи предполагают общую категорию, район или похожее описание.</p>
          </div>
          {activeCase && <span className="font-mono text-[11px] text-muted-foreground">{relatedCases.length} связей</span>}
        </div>
        <div className="min-h-0 flex-1">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.25, maxZoom: 1 }}
            onNodeClick={(_event, node) => onCaseClick(node.id)}
            nodesConnectable={false}
            elementsSelectable
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#2a2d31" gap={22} />
            <Controls />
            <MiniMap nodeColor={node => getCategoryColor((node.data as CaseNodeData).case.category)} maskColor="rgba(16,17,19,0.72)" />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}

function getRelationshipReason(first: Case, second: Case): string {
  const reasons: string[] = [];
  if (first.category === second.category) reasons.push('категория');
  if (first.district === second.district) reasons.push('район');
  const firstWords = new Set(first.description.toLowerCase().split(/\s+/).filter(word => word.length > 4));
  const sharedWords = [...new Set(second.description.toLowerCase().split(/\s+/).filter(word => word.length > 4 && firstWords.has(word)))];
  if (sharedWords.length) reasons.push(`текст: ${sharedWords.slice(0, 2).join(', ')}`);
  return reasons.join(' · ') || 'похожее обращение';
}
