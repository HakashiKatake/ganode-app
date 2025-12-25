import React, { useState } from 'react';
import { 
  Menu,  
  Save, 
  Trash2, 
  Workflow,
  FileText,
  Download,
  Settings,
  HelpCircle,
  Play,
  Share2,
  ChevronDown,
  LayoutDashboard
} from 'lucide-react';
import { useGraphStore } from '@/store/graphStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import ScriptImportModal from './ScriptImportModal';
import ExportModal from './ExportModal';
import HelpModal from './HelpModal';
import { cn } from '@/lib/utils';

export default function GraphToolbar() {
  const { graphName, setGraphName, clearGraph, nodes, edges, loadSampleWorkflow } = useGraphStore();
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(graphName);
  const [importOpen, setImportOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const handleNameSubmit = () => {
    if (tempName.trim()) {
      setGraphName(tempName.trim());
    }
    setIsEditingName(false);
  };

  const handleClearGraph = () => {
    if (window.confirm('Are you sure you want to clear the entire graph? This cannot be undone.')) {
      clearGraph();
    }
  };

  return (
    <TooltipProvider>
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none w-full max-w-4xl px-4">
        
        {/* Main Floating Toolbar */}
        <div className="pointer-events-auto h-14 bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 rounded-full shadow-2xl flex items-center px-4 gap-4 animate-in slide-in-from-top-4 duration-500">
          
          {/* Logo & Name */}
          <div className="flex items-center gap-3 pr-4 border-r border-slate-700/50">
            <div className="p-1.5 bg-gradient-to-br from-violet-600 to-purple-600 rounded-lg shadow-lg shadow-violet-900/20">
              <Workflow className="w-4 h-4 text-white" />
            </div>
            
             {/* Graph Name */}
            {isEditingName ? (
              <Input
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onBlur={handleNameSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                className="h-8 w-40 bg-slate-800 border-slate-600 text-white rounded-md text-sm px-2"
                autoFocus
              />
            ) : (
              <button
                onClick={() => {
                  setTempName(graphName);
                  setIsEditingName(true);
                }}
                className="text-sm font-semibold text-slate-200 hover:text-white transition-colors px-2 py-1 rounded-md hover:bg-slate-800/50 max-w-[200px] truncate"
              >
                {graphName}
              </button>
            )}
          </div>

          {/* Primary Actions */}
          <div className="flex items-center gap-1">
             <Button
                variant="ghost"
                size="sm"
                onClick={loadSampleWorkflow}
                className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-900/20 h-9 px-3 rounded-full"
              >
                <Play className="w-3.5 h-3.5 mr-2 fill-current" />
                Demo
              </Button>

              <div className="w-px h-4 bg-slate-700 mx-1" />

              <Button
                variant="ghost"
                size="sm"
                onClick={() => useGraphStore.getState().layoutGraph()}
                className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-900/20 h-9 px-3 rounded-full"
              >
                <LayoutDashboard className="w-3.5 h-3.5 mr-2" />
                Auto Layout
              </Button>

              <div className="w-px h-4 bg-slate-700 mx-1" />

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setImportOpen(true)}
                className="text-slate-300 hover:text-white hover:bg-slate-800 h-9 px-3 rounded-full"
              >
                <FileText className="w-3.5 h-3.5 mr-2" />
                Import
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExportOpen(true)}
                disabled={nodes.length === 0}
                className="text-slate-300 hover:text-white hover:bg-slate-800 h-9 px-3 rounded-full disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 mr-2" />
                Export
              </Button>
          </div>

          {/* Right Section - Stats & More */}
          <div className="flex items-center gap-3 pl-4 border-l border-slate-700/50">
             <div className="flex items-center gap-3 text-[10px] font-medium text-slate-500 hidden md:flex">
              <span className="flex items-center gap-1.5 bg-slate-800/50 px-2 py-1 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                {nodes.length} Nodes
              </span>
              <span className="flex items-center gap-1.5 bg-slate-800/50 px-2 py-1 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                {edges.length} Edges
              </span>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white">
                  <Menu className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-slate-900/95 backdrop-blur-xl border-slate-700">
                <DropdownMenuLabel className="text-slate-500 text-xs font-normal uppercase tracking-wider">Application</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-700" />
                <DropdownMenuItem onClick={() => setHelpOpen(true)} className="text-slate-200">
                   <HelpCircle className="w-4 h-4 mr-2" /> Help & Guide
                </DropdownMenuItem>
                <DropdownMenuItem className="text-slate-200">
                   <Settings className="w-4 h-4 mr-2" /> Settings
                </DropdownMenuItem>
                <DropdownMenuItem className="text-slate-200">
                   <Share2 className="w-4 h-4 mr-2" /> Share Graph
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-700" />
                <DropdownMenuItem onClick={handleClearGraph} className="text-red-400 focus:text-red-300 focus:bg-red-900/20">
                   <Trash2 className="w-4 h-4 mr-2" /> Clear Canvas
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Modals - Controlled by state */}
      <ScriptImportModal open={importOpen} onOpenChange={setImportOpen} />
      <ExportModal open={exportOpen} onOpenChange={setExportOpen} />
      <HelpModal open={helpOpen} onOpenChange={setHelpOpen} />
    </TooltipProvider>
  );
}
