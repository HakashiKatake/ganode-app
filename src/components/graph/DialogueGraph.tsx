'use client';

import React, { useCallback, useMemo, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  Panel,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useGraphStore } from '@/store/graphStore';
import StyleTransferNode from '@/components/nodes/StyleTransferNode';
import NodeSidebar from './NodeSidebar';
import BottomDock from './BottomDock';
import SettingsModal from './SettingsModal';
import ShareModal from './ShareModal';
import { DialogueNodeType } from '@/types/dialogue';

interface DialogueGraphProps {
  isGuest?: boolean;
  projectId?: string;
}

const nodeTypes: any = {
  styleTransfer: StyleTransferNode,
};

const defaultEdgeOptions = {
  type: 'smoothstep',
  animated: true,
  style: {
    strokeWidth: 2,
    stroke: '#64748b', // slate-500
  },
};

// Inner component that uses useReactFlow (must be inside ReactFlowProvider)
function DialogueGraphInner({ isGuest = false, projectId }: DialogueGraphProps) {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    setSelectedNode,
    isLoading,
  } = useGraphStore();

  const { screenToFlowPosition } = useReactFlow();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow') as DialogueNodeType;
      if (!type) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addNode(type, position);
    },
    [screenToFlowPosition, addNode]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  const proOptions = useMemo(() => ({ hideAttribution: true }), []);

  const handleShareClick = () => {
    if (isGuest) {
      // For guests, redirect to sign in
      window.location.href = '/sign-in';
    } else {
      setShareOpen(true);
    }
  };

  return (
    <>
      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-300">
          <div className="flex flex-col items-center gap-4 p-8 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-2 bg-violet-400 rounded-full animate-pulse" />
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-white font-medium mb-1">Processing AI</h3>
              <p className="text-sm text-slate-400">Expanding your narrative...</p>
            </div>
          </div>
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        proOptions={proOptions}
        fitView
        snapToGrid
        snapGrid={[20, 20]}
        className="bg-transparent"
        minZoom={0.2}
        maxZoom={2}
      >
        {/* Custom Background */}
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.5}
          color="#334155" // Slate 700
          className="opacity-40"
        />
        
        <Controls
          className="!m-4 !border-none !bg-slate-800/80 !shadow-xl !backdrop-blur-md !text-slate-400 !p-1 !rounded-xl"
        />
        
        <MiniMap
          className="!m-4 !bg-slate-900/80 !border-slate-700/50 !rounded-xl !shadow-xl !backdrop-blur-md overflow-hidden"
          nodeColor={(node) => {
            switch (node.data?.type) {
              case 'root': return '#f97316'; // orange-500
              case 'dialogue': return '#64748b'; // slate-500
              case 'choice': return '#10b981'; // emerald-500
              case 'event': return '#8b5cf6'; // violet-500
              case 'condition': return '#06b6d4'; // cyan-500
              case 'note': return '#eab308'; // yellow-500
              case 'delay': return '#ec4899'; // pink-500
              case 'end': return '#ef4444'; // red-500
              default: return '#475569';
            }
          }}
          maskColor="rgba(15, 23, 42, 0.6)"
          zoomable
          pannable
        />
        
        {/* Empty State */}
        {nodes.length === 0 && (
          <Panel position="top-center">
            <div className="text-center p-10 bg-slate-900/50 rounded-2xl border border-slate-700/50 backdrop-blur-xl max-w-lg mx-auto">
              <div className="w-20 h-20 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-white/5">
                 <div className="text-4xl animate-bounce">✨</div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                Start Your Story
              </h3>
              <p className="text-slate-400 mb-8 leading-relaxed">
                Drag nodes from the sidebar, or import an existing screenplay to begin.
                Use AI to generate "What If" scenarios instantly.
              </p>
              <div className="flex justify-center gap-4 text-xs text-slate-500 font-mono">
                <span className="flex items-center gap-1">
                  <kbd className="px-2 py-1 bg-slate-800 rounded border border-slate-700">⌘</kbd> + Drag to Pan
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-2 py-1 bg-slate-800 rounded border border-slate-700">Scroll</kbd> to Zoom
                </span>
              </div>
            </div>
          </Panel>
        )}
      </ReactFlow>

      {/* Bottom Dock */}
      <BottomDock 
        isGuest={isGuest} 
        onShareClick={handleShareClick}
        onSettingsClick={() => setSettingsOpen(true)}
      />

      {/* Modals */}
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
      {!isGuest && projectId && (
        <ShareModal open={shareOpen} onOpenChange={setShareOpen} projectId={projectId} />
      )}
    </>
  );
}

// Main exported component - wraps inner component with ReactFlowProvider
export default function DialogueGraph({ isGuest = false, projectId }: DialogueGraphProps) {
  return (
    <div className="w-full h-full flex relative overflow-hidden bg-slate-950">
      {/* Background radial gradient for depth */}
      <div className="absolute inset-0 bg-gradient-radial from-violet-900/10 via-transparent to-transparent pointer-events-none z-0" />
      
      {/* Sidebar - Floating Style */}
      <div className="absolute left-4 top-4 bottom-20 z-40 pointer-events-none">
         <div className="pointer-events-auto h-full">
            <NodeSidebar />
         </div>
      </div>

      {/* React Flow Canvas - wrapped in provider */}
      <div className="flex-1 relative z-10">
        <ReactFlowProvider>
          <DialogueGraphInner isGuest={isGuest} projectId={projectId} />
        </ReactFlowProvider>
      </div>
    </div>
  );
}
