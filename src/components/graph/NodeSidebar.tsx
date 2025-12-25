'use client';

import React from 'react';
import { 
  Play, 
  MessageSquare, 
  GitBranch, 
  Zap, 
  ChevronLeft, 
  ChevronRight,
  GripVertical,
  StickyNote,
  Timer,
  StopCircle,
  HelpCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { DialogueNodeType } from '@/types/dialogue';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface NodeConfig {
  type: DialogueNodeType;
  label: string;
  icon: React.ElementType;
  description: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

const NODE_CONFIGS: NodeConfig[] = [
  {
    type: 'root',
    label: 'Trigger',
    icon: Zap,
    description: 'Start of dialogue flow',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10 hover:bg-orange-500/20',
    borderColor: 'border-orange-500/20 group-hover:border-orange-500/40'
  },
  {
    type: 'dialogue',
    label: 'Dialogue',
    icon: MessageSquare,
    description: 'Character speech',
    color: 'text-slate-400',
    bgColor: 'bg-slate-500/10 hover:bg-slate-500/20',
    borderColor: 'border-slate-500/20 group-hover:border-slate-500/40'
  },
  {
    type: 'choice',
    label: 'Branch',
    icon: GitBranch,
    description: 'Player decision point',
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10 hover:bg-emerald-500/20',
    borderColor: 'border-emerald-500/20 group-hover:border-emerald-500/40'
  },
  {
    type: 'event',
    label: 'Action',
    icon: Play,
    description: 'Trigger game event',
    color: 'text-violet-400',
    bgColor: 'bg-violet-500/10 hover:bg-violet-500/20',
    borderColor: 'border-violet-500/20 group-hover:border-violet-500/40'
  },
  {
    type: 'condition',
    label: 'Condition',
    icon: HelpCircle,
    description: 'Check game state',
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/10 hover:bg-cyan-500/20',
    borderColor: 'border-cyan-500/20 group-hover:border-cyan-500/40'
  },
  {
    type: 'note',
    label: 'Note',
    icon: StickyNote,
    description: 'Designer comments',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/10 hover:bg-yellow-500/20',
    borderColor: 'border-yellow-500/20 border-dashed group-hover:border-yellow-500/40'
  },
  {
    type: 'delay',
    label: 'Delay',
    icon: Timer,
    description: 'Wait timer',
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/10 hover:bg-pink-500/20',
    borderColor: 'border-pink-500/20 group-hover:border-pink-500/40'
  },
  {
    type: 'end',
    label: 'End',
    icon: StopCircle,
    description: 'End dialogue path',
    color: 'text-red-400',
    bgColor: 'bg-red-500/10 hover:bg-red-500/20',
    borderColor: 'border-red-500/20 group-hover:border-red-500/40'
  },
];

export default function NodeSidebar() {
  const [collapsed, setCollapsed] = React.useState(false);

  const onDragStart = (event: React.DragEvent, nodeType: DialogueNodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className={cn(
        'h-full transition-all duration-300 flex flex-col',
        'bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 shadow-2xl rounded-2xl overflow-hidden',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-700/50 flex items-center justify-between bg-white/5">
        {!collapsed && (
          <h2 className="font-semibold text-white text-sm tracking-wide">Palette</h2>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="h-6 w-6 text-slate-400 hover:text-white hover:bg-slate-800 ml-auto"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Node List */}
      <ScrollArea className="flex-1 p-3">
        <div className="space-y-3">
          {NODE_CONFIGS.map((config) => {
            const Icon = config.icon;
            return (
              <div
                key={config.type}
                draggable
                onDragStart={(e) => onDragStart(e, config.type)}
                className={cn(
                  'group relative rounded-xl cursor-grab active:cursor-grabbing transition-all duration-200',
                  'border',
                  config.bgColor,
                  config.borderColor,
                  collapsed ? 'p-3 flex justify-center' : 'p-3'
                )}
              >
                {collapsed ? (
                   <Icon className={cn('w-5 h-5 transition-transform group-hover:scale-110', config.color)} />
                ) : (
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        'p-2 rounded-lg bg-slate-950/50 shrink-0 border border-white/5 shadow-sm',
                      )}
                    >
                      <Icon className={cn('w-4 h-4', config.color)} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-medium text-slate-200 text-sm">
                          {config.label}
                        </h3>
                        <GripVertical className="w-3 h-3 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-[10px] text-slate-400 leading-tight">
                        {config.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Footer */}
      {!collapsed && (
        <div className="p-3 border-t border-slate-700/50 bg-slate-950/30">
          <div className="text-center text-[10px] text-slate-500 font-medium uppercase tracking-wider">
             Drag to Canvas
          </div>
        </div>
      )}
    </div>
  );
}
