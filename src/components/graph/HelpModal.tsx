'use client';

import React from 'react';
import { 
  HelpCircle, 
  X, 
  Play, 
  MousePointer, 
  GitBranch, 
  Sparkles, 
  Download,
  FileText,
  Keyboard,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

interface HelpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function HelpModal({ open, onOpenChange }: HelpModalProps) {
  const features = [
    {
      icon: Play,
      title: 'Demo Workflow',
      description: 'Click the green "Demo" button to load a sample dialogue tree and explore all features.',
      color: 'text-emerald-400',
    },
    {
      icon: MousePointer,
      title: 'Drag & Drop Nodes',
      description: 'Drag nodes from the left sidebar onto the canvas. Connect nodes by dragging from output handles (bottom) to input handles (top).',
      color: 'text-blue-400',
    },
    {
      icon: FileText,
      title: 'Import Scripts',
      description: 'Click "Import" to paste a screenplay. Use format: CHARACTER NAME: Dialogue text. Each line becomes a connected node.',
      color: 'text-violet-400',
    },
    {
      icon: GitBranch,
      title: 'AI Branch Generation',
      description: 'After importing a script, use "AI Branching" tab to automatically generate "What If" alternative dialogue paths.',
      color: 'text-purple-400',
    },
    {
      icon: Sparkles,
      title: 'Style Transfer',
      description: 'Select a persona from the dropdown in any node to rewrite dialogue in styles like Pirate, Shakespeare, Cyberpunk, and more.',
      color: 'text-pink-400',
    },
    {
      icon: Download,
      title: 'Export Options',
      description: 'Export your graph as JSON for storage, or as Unity C# ScriptableObject for game engine integration.',
      color: 'text-amber-400',
    },
  ];

  const shortcuts = [
    { keys: ['Delete', 'Backspace'], action: 'Delete selected node' },
    { keys: ['Ctrl', 'Z'], action: 'Undo (coming soon)' },
    { keys: ['Ctrl', 'Shift', 'Z'], action: 'Redo (coming soon)' },
    { keys: ['Scroll'], action: 'Zoom in/out' },
    { keys: ['Click', 'Drag'], action: 'Pan canvas' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-700 sm:max-w-[700px] max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-400" />
            How to Use Narrative Architect
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Learn how to create interactive dialogue trees with AI-powered features.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6">
            {/* Quick Start */}
            <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-lg p-4 border border-emerald-500/30">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-emerald-500/20 rounded-lg">
                  <Zap className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h4 className="font-medium text-white mb-1">Quick Start</h4>
                  <p className="text-sm text-slate-400">
                    Click the <span className="text-emerald-400 font-medium">Demo</span> button in the toolbar 
                    to load a sample workflow. This will show you a complete dialogue tree 
                    with both canon and AI-generated branches!
                  </p>
                </div>
              </div>
            </div>

            {/* Features */}
            <div>
              <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-400" />
                Features
              </h3>
              <div className="grid gap-3">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700/50"
                  >
                    <feature.icon className={`w-5 h-5 ${feature.color} shrink-0 mt-0.5`} />
                    <div>
                      <h4 className="text-sm font-medium text-white">{feature.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keyboard Shortcuts */}
            <div>
              <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-blue-400" />
                Keyboard Shortcuts
              </h3>
              <div className="bg-slate-800/50 rounded-lg border border-slate-700/50 overflow-hidden">
                {shortcuts.map((shortcut, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between px-3 py-2 ${
                      index !== shortcuts.length - 1 ? 'border-b border-slate-700/50' : ''
                    }`}
                  >
                    <div className="flex gap-1">
                      {shortcut.keys.map((key, i) => (
                        <React.Fragment key={i}>
                          <kbd className="px-2 py-1 text-xs font-mono bg-slate-700 rounded text-slate-300">
                            {key}
                          </kbd>
                          {i < shortcut.keys.length - 1 && (
                            <span className="text-slate-500 text-xs">+</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                    <span className="text-xs text-slate-400">{shortcut.action}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Node Types */}
            <div>
              <h3 className="text-white font-medium mb-3">Node Types</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: 'Start Node', color: 'bg-emerald-500', desc: 'Entry point' },
                  { name: 'Dialogue', color: 'bg-blue-500', desc: 'Character speech' },
                  { name: 'Choice', color: 'bg-purple-500', desc: 'Decision point' },
                  { name: 'Event', color: 'bg-amber-500', desc: 'Game triggers' },
                ].map((node, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 p-2 rounded bg-slate-800/50 border border-slate-700/50"
                  >
                    <div className={`w-3 h-3 rounded ${node.color}`} />
                    <div>
                      <span className="text-xs font-medium text-white">{node.name}</span>
                      <span className="text-xs text-slate-500 ml-1">- {node.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Legend */}
            <div>
              <h3 className="text-white font-medium mb-3">Visual Legend</h3>
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <div className="w-16 h-4 border-2 border-blue-500 rounded" />
                  <span>Solid border = Canon (user-created) node</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-4 border-2 border-dashed border-violet-400 rounded" />
                  <span>Dashed border = AI-generated branch node</span>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="mt-4">
          <Button
            onClick={() => onOpenChange(false)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Got it!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
