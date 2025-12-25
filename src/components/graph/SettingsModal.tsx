'use client';

import { useState } from 'react';
import { Settings, Keyboard, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const [autoSave, setAutoSave] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showMinimap, setShowMinimap] = useState(true);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-700 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" />
            Settings
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Customize your editor experience
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="general" className="mt-4">
          <TabsList className="bg-slate-800 border border-slate-700">
            <TabsTrigger value="general" className="data-[state=active]:bg-slate-700">
              General
            </TabsTrigger>
            <TabsTrigger value="shortcuts" className="data-[state=active]:bg-slate-700">
              Shortcuts
            </TabsTrigger>
            <TabsTrigger value="about" className="data-[state=active]:bg-slate-700">
              About
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="mt-4 space-y-4">
            <SettingRow
              label="Auto-save"
              description="Automatically save changes every 30 seconds"
              checked={autoSave}
              onCheckedChange={setAutoSave}
            />
            <SettingRow
              label="Snap to Grid"
              description="Align nodes to a grid when moving"
              checked={snapToGrid}
              onCheckedChange={setSnapToGrid}
            />
            <SettingRow
              label="Show Minimap"
              description="Display a minimap for navigation"
              checked={showMinimap}
              onCheckedChange={setShowMinimap}
            />
          </TabsContent>

          <TabsContent value="shortcuts" className="mt-4">
            <div className="space-y-3">
              <ShortcutRow keys={['Delete', 'Backspace']} action="Delete selected node" />
              <ShortcutRow keys={['Ctrl', 'Z']} action="Undo (coming soon)" />
              <ShortcutRow keys={['Ctrl', 'Shift', 'Z']} action="Redo (coming soon)" />
              <ShortcutRow keys={['Ctrl', 'S']} action="Save project" />
              <ShortcutRow keys={['Scroll']} action="Zoom in/out" />
              <ShortcutRow keys={['Click', 'Drag']} action="Pan canvas" />
            </div>
          </TabsContent>

          <TabsContent value="about" className="mt-4">
            <div className="text-center py-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-cyan-500 to-emerald-500 rounded-2xl flex items-center justify-center">
                <Info className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Narrative Architect</h3>
              <p className="text-sm text-slate-400 mb-4">
                A visual dialogue graph editor with AI-powered features
              </p>
              <p className="text-xs text-slate-500">Version 1.0.0</p>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function SettingRow({ 
  label, 
  description, 
  checked, 
  onCheckedChange 
}: { 
  label: string; 
  description: string; 
  checked: boolean; 
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-xs text-slate-400">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function ShortcutRow({ keys, action }: { keys: string[]; action: string }) {
  return (
    <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
      <div className="flex items-center gap-1">
        {keys.map((key, i) => (
          <span key={i}>
            <kbd className="px-2 py-1 text-xs font-mono bg-slate-700 border border-slate-600 rounded text-slate-300">
              {key}
            </kbd>
            {i < keys.length - 1 && <span className="text-slate-500 mx-1">+</span>}
          </span>
        ))}
      </div>
      <span className="text-sm text-slate-400">{action}</span>
    </div>
  );
}
