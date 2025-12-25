'use client';

import { useState } from 'react';
import {
  Undo2,
  Redo2,
  Trash2,
  Download,
  Upload,
  LayoutGrid,
  Settings,
  HelpCircle,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Share2,
  LogIn,
} from 'lucide-react';
import { useReactFlow } from '@xyflow/react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useGraphStore } from '@/store/graphStore';
import ScriptImportModal from './ScriptImportModal';
import ExportModal from './ExportModal';
import HelpModal from './HelpModal';
import { cn } from '@/lib/utils';

interface BottomDockProps {
  isGuest?: boolean;
  onShareClick?: () => void;
  onSettingsClick?: () => void;
}

export default function BottomDock({ isGuest = false, onShareClick, onSettingsClick }: BottomDockProps) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const { layoutGraph, deleteNode, selectedNodeId } = useGraphStore();
  const [importOpen, setImportOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const handleDelete = () => {
    if (selectedNodeId) {
      deleteNode(selectedNodeId);
    }
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <div className="flex items-center gap-1 px-3 py-2 bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl">
          {/* Undo/Redo */}
          <div className="flex items-center gap-0.5 pr-2 border-r border-slate-700/50">
            <DockButton icon={Undo2} tooltip="Undo (coming soon)" disabled />
            <DockButton icon={Redo2} tooltip="Redo (coming soon)" disabled />
          </div>

          {/* Edit Actions */}
          <div className="flex items-center gap-0.5 px-2 border-r border-slate-700/50">
            <DockButton 
              icon={Trash2} 
              tooltip="Delete selected" 
              onClick={handleDelete}
              disabled={!selectedNodeId}
            />
            <DockButton 
              icon={LayoutGrid} 
              tooltip="Auto-layout" 
              onClick={() => layoutGraph()}
            />
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-0.5 px-2 border-r border-slate-700/50">
            <DockButton icon={ZoomOut} tooltip="Zoom out" onClick={() => zoomOut()} />
            <DockButton icon={ZoomIn} tooltip="Zoom in" onClick={() => zoomIn()} />
            <DockButton icon={Maximize2} tooltip="Fit view" onClick={() => fitView()} />
          </div>

          {/* Import/Export */}
          <div className="flex items-center gap-0.5 px-2 border-r border-slate-700/50">
            <DockButton icon={Upload} tooltip="Import" onClick={() => setImportOpen(true)} />
            <DockButton icon={Download} tooltip="Export" onClick={() => setExportOpen(true)} />
          </div>

          {/* Help & Settings */}
          <div className="flex items-center gap-0.5 pl-2">
            <DockButton icon={HelpCircle} tooltip="Help" onClick={() => setHelpOpen(true)} />
            <DockButton icon={Settings} tooltip="Settings" onClick={onSettingsClick} />
          </div>

          {/* Share Button - Special styling */}
          <div className="pl-3 ml-2 border-l border-slate-700/50">
            {isGuest ? (
              <Button
                size="sm"
                className="bg-cyan-600 hover:bg-cyan-500 text-white gap-2 rounded-xl"
                onClick={onShareClick}
              >
                <LogIn className="w-4 h-4" />
                Sign in to share
              </Button>
            ) : (
              <DockButton 
                icon={Share2} 
                tooltip="Share" 
                onClick={onShareClick}
                highlight
              />
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <ScriptImportModal open={importOpen} onOpenChange={setImportOpen} />
      <ExportModal open={exportOpen} onOpenChange={setExportOpen} />
      <HelpModal open={helpOpen} onOpenChange={setHelpOpen} />
    </TooltipProvider>
  );
}

function DockButton({ 
  icon: Icon, 
  tooltip, 
  onClick, 
  disabled = false,
  highlight = false,
}: { 
  icon: React.ElementType; 
  tooltip: string; 
  onClick?: () => void;
  disabled?: boolean;
  highlight?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClick}
          disabled={disabled}
          className={cn(
            "h-9 w-9 rounded-xl transition-all",
            disabled 
              ? "text-slate-600 cursor-not-allowed" 
              : "text-slate-400 hover:text-white hover:bg-slate-800",
            highlight && "text-cyan-400 hover:text-cyan-300"
          )}
        >
          <Icon className="w-4 h-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top" className="bg-slate-800 border-slate-700 text-white">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}
