'use client';

import { ReactFlowProvider } from '@xyflow/react';
import DialogueGraph from '@/components/graph/DialogueGraph';
import GraphToolbar from '@/components/graph/GraphToolbar';

export default function Home() {
  return (
    <ReactFlowProvider>
      <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-950">
        <GraphToolbar />
        <main className="flex-1 overflow-hidden">
          <DialogueGraph />
        </main>
      </div>
    </ReactFlowProvider>
  );
}
