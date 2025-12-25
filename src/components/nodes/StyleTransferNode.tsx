'use client';

import React, { memo, useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { 
  MoreHorizontal, 
  Trash2, 
  Check, 
  X, 
  Sparkles,
  MessageSquare,
  GitBranch,
  Zap,
  Play,
  Edit3
} from 'lucide-react';
import { DialogueNodeData, PersonaType } from '@/types/dialogue';
import { useGraphStore } from '@/store/graphStore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const PERSONAS: { value: PersonaType; label: string; icon: string }[] = [
  { value: 'default', label: 'Default', icon: '📝' },
  { value: 'pirate', label: 'Pirate', icon: '🏴‍☠️' },
  { value: 'cyberpunk', label: 'Cyberpunk', icon: '🤖' },
  { value: 'shakespeare', label: 'Shakespeare', icon: '🎭' },
  { value: 'film-noir', label: 'Film Noir', icon: '🎬' },
  { value: 'medieval', label: 'Medieval', icon: '⚔️' },
  { value: 'sci-fi', label: 'Sci-Fi', icon: '🚀' },
  { value: 'western', label: 'Western', icon: '🤠' },
];

// N8N-Inspired Node Configuration
const NODE_TYPE_CONFIG: Record<string, {
  icon: typeof Zap;
  label: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  iconBg: string;
  shape: string;
  glowClass: string;
}> = {
  root: {
    icon: Zap,
    label: 'Trigger',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/50',
    textColor: 'text-orange-400',
    iconBg: 'bg-orange-500',
    shape: 'pill',
    glowClass: 'node-glow-amber',
  },
  dialogue: {
    icon: MessageSquare,
    label: 'Dialogue',
    bgColor: 'bg-slate-800/80',
    borderColor: 'border-slate-600/50',
    textColor: 'text-slate-300',
    iconBg: 'bg-slate-700',
    shape: 'rounded',
    glowClass: '',
  },
  choice: {
    icon: GitBranch,
    label: 'Branch',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/50',
    textColor: 'text-emerald-400',
    iconBg: 'bg-emerald-600',
    shape: 'diamond-hint',
    glowClass: 'node-glow-emerald',
  },
  event: {
    icon: Play,
    label: 'Action',
    bgColor: 'bg-violet-500/10',
    borderColor: 'border-violet-500/50',
    textColor: 'text-violet-400',
    iconBg: 'bg-violet-600',
    shape: 'circle',
    glowClass: 'node-glow-violet',
  },
  note: {
    icon: Edit3,
    label: 'Note',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/50 border-dashed',
    textColor: 'text-yellow-400',
    iconBg: 'bg-yellow-600',
    shape: 'rounded',
    glowClass: '',
  },
  condition: {
    icon: GitBranch,
    label: 'Condition',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/50',
    textColor: 'text-cyan-400',
    iconBg: 'bg-cyan-600',
    shape: 'diamond-hint',
    glowClass: 'node-glow-cyan',
  },
  delay: {
    icon: MoreHorizontal,
    label: 'Delay',
    bgColor: 'bg-pink-500/10',
    borderColor: 'border-pink-500/50',
    textColor: 'text-pink-400',
    iconBg: 'bg-pink-600',
    shape: 'pill',
    glowClass: '',
  },
  end: {
    icon: X,
    label: 'End',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/50',
    textColor: 'text-red-400',
    iconBg: 'bg-red-600',
    shape: 'circle',
    glowClass: '',
  },
};

function StyleTransferNode({ id, data: initialData, selected }: NodeProps) {
  const data = initialData as unknown as DialogueNodeData;
  const { updateNode, deleteNode, applyStyleTransfer, acceptStyleTransfer, rejectStyleTransfer, setLoading, isLoading } = useGraphStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(data.text);
  const [editSpeaker, setEditSpeaker] = useState(data.speaker);

  const config = NODE_TYPE_CONFIG[data.type];
  const TypeIcon = config.icon;
  const isCanon = data.metadata.isCanon;
  const hasDraft = data.styleMode && data.draftText;

  const handleStyleTransfer = async (persona: PersonaType) => {
    if (persona === 'default') return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/style-transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeId: id, text: data.text, persona }),
      });
      if (!response.ok) throw new Error('Style transfer failed');
      const result = await response.json();
      applyStyleTransfer(id, result.draftText, persona);
    } catch (error) {
      console.error('Style transfer error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = () => {
    updateNode(id, { text: editText, speaker: editSpeaker });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditText(data.text);
    setEditSpeaker(data.speaker);
    setIsEditing(false);
  };

  // Get shape-specific classes
  const getShapeClasses = () => {
    switch (config.shape) {
      case 'pill':
        return 'rounded-full px-6';
      case 'circle':
        return 'rounded-2xl aspect-square flex items-center justify-center';
      case 'diamond-hint':
        return 'rounded-xl border-l-4';
      default:
        return 'rounded-xl';
    }
  };

  // Render compact layout for circle/pill shapes
  const isCompactLayout = config.shape === 'circle' || config.shape === 'pill';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'group relative',
        isCompactLayout ? 'min-w-[200px]' : 'min-w-[320px] max-w-[400px]',
        getShapeClasses(),
        config.bgColor,
        'border-2',
        config.borderColor,
        'backdrop-blur-xl shadow-lg',
        'transition-all duration-200',
        selected && cn('ring-2 ring-cyan-400/50 ring-offset-2 ring-offset-[#0d0f12]', config.glowClass)
      )}
    >
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !rounded-full !bg-[#0d0f12] !border-2 !border-slate-500 !-top-1.5 transition-all hover:!border-cyan-400 hover:!bg-cyan-400"
      />

      {/* === COMPACT LAYOUT (Root/Event) === */}
      {isCompactLayout ? (
        <div className="flex items-center gap-3 p-4">
          <div className={cn('p-2.5 rounded-lg', config.iconBg, 'shadow-lg')}>
            <TypeIcon className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-sm font-bold text-white truncate">{data.speaker}</span>
            <span className={cn('text-xs font-medium', config.textColor)}>{config.label}</span>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500 hover:text-white hover:bg-white/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36 bg-slate-900 border-slate-700">
              <DropdownMenuItem onClick={() => setIsEditing(true)} className="text-slate-300 focus:bg-slate-800 text-xs cursor-pointer">
                <Edit3 className="w-3.5 h-3.5 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => deleteNode(id)} className="text-red-400 focus:bg-red-950/50 text-xs cursor-pointer">
                <Trash2 className="w-3.5 h-3.5 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : (
        /* === FULL LAYOUT (Dialogue/Choice) === */
        <>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className={cn('p-2 rounded-lg shadow-inner', config.iconBg)}>
                <TypeIcon className="w-4 h-4 text-white" />
              </div>
              <div className="flex flex-col">
                {isEditing ? (
                  <Input
                    value={editSpeaker}
                    onChange={(e) => setEditSpeaker(e.target.value)}
                    className="h-6 w-32 bg-slate-800 border-slate-600 text-xs font-semibold px-2"
                  />
                ) : (
                  <span className="text-sm font-bold text-white tracking-tight">{data.speaker}</span>
                )}
                <span className={cn('text-[10px] font-medium uppercase tracking-wider', config.textColor)}>{config.label}</span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {!isCanon && (
                <Badge variant="outline" className="text-[10px] h-5 px-1.5 border-dashed border-violet-500/50 text-violet-400 bg-violet-500/10">
                  AI
                </Badge>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-36 bg-slate-900 border-slate-700">
                  <DropdownMenuLabel className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-700" />
                  <DropdownMenuItem onClick={() => setIsEditing(true)} className="text-slate-300 focus:bg-slate-800 text-xs cursor-pointer">
                    <Edit3 className="w-3.5 h-3.5 mr-2" />
                    Edit Node
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => deleteNode(id)} className="text-red-400 focus:bg-red-950/50 text-xs cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 space-y-3">
            {hasDraft ? (
              <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
                <div className="rounded-lg border border-slate-700/50 bg-slate-950/30 p-3">
                  <div className="text-[10px] font-medium text-slate-500 mb-1">Original</div>
                  <div className="text-sm text-slate-400 line-through">{data.originalText}</div>
                </div>
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
                  <div className="text-[10px] font-medium text-emerald-400 mb-1">{data.selectedPersona} Style</div>
                  <div className="text-sm text-emerald-100">{data.draftText}</div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => acceptStyleTransfer(id)} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white">
                    <Check className="w-3.5 h-3.5 mr-1.5" />Apply
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => rejectStyleTransfer(id)} className="flex-1 border-slate-700 text-slate-400 hover:bg-slate-800">
                    <X className="w-3.5 h-3.5 mr-1.5" />Discard
                  </Button>
                </div>
              </div>
            ) : isEditing ? (
              <div className="space-y-3">
                <Textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="min-h-[100px] bg-slate-800/50 border-slate-600 text-slate-200 resize-none"
                  placeholder="Enter dialogue..."
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveEdit} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white">
                    <Check className="w-3.5 h-3.5 mr-1.5" />Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleCancelEdit} className="flex-1 border-slate-700 text-slate-400 hover:bg-slate-800">
                    <X className="w-3.5 h-3.5 mr-1.5" />Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="relative group/text">
                <p className="text-sm text-slate-300 leading-relaxed">{data.text}</p>
                <button 
                  onClick={() => setIsEditing(true)}
                  className="absolute -right-2 -top-2 opacity-0 group-hover/text:opacity-100 transition-opacity p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white border border-slate-700"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Style Transfer Selector */}
            {!isEditing && !hasDraft && (
              <div className="flex items-center gap-2 pt-2 border-t border-slate-700/50">
                <Select onValueChange={(value) => handleStyleTransfer(value as PersonaType)} disabled={isLoading}>
                  <SelectTrigger className="h-7 bg-slate-800/50 border-slate-700 text-xs text-slate-400 flex-1">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-cyan-400" />
                      <SelectValue placeholder="Rewrite style..." />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700">
                    {PERSONAS.map((persona) => (
                      <SelectItem key={persona.value} value={persona.value} className="text-slate-200 focus:bg-slate-800 text-xs">
                        <span className="flex items-center gap-2">
                          <span>{persona.icon}</span>
                          <span>{persona.label}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {data.metadata.sentiment && data.metadata.sentiment !== 'neutral' && (
                  <Badge variant="secondary" className="text-[10px] h-5 bg-slate-800 border border-slate-700 text-slate-400">
                    {data.metadata.sentiment}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !rounded-full !bg-[#0d0f12] !border-2 !border-slate-500 !-bottom-1.5 transition-all hover:!border-cyan-400 hover:!bg-cyan-400"
      />
    </motion.div>
  );
}

export default memo(StyleTransferNode);
