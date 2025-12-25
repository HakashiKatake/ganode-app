'use client';

import React, { useState } from 'react';
import { Download, FileJson, FileCode, Copy, Check, X } from 'lucide-react';
import { useGraphStore } from '@/store/graphStore';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ExportModal({ open, onOpenChange }: ExportModalProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const { exportToJSON, exportToUnity, nodes, graphName } = useGraphStore();

  const jsonOutput = exportToJSON();
  const unityOutput = exportToUnity();

  const handleCopy = async (content: string, type: string) => {
    await navigator.clipboard.writeText(content);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDownload = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type: `text/${type}` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-700 sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Download className="w-5 h-5 text-emerald-400" />
            Export Graph
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Export your dialogue graph in different formats.
          </DialogDescription>
        </DialogHeader>

        {nodes.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Download className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No nodes to export. Create some nodes first!</p>
          </div>
        ) : (
          <Tabs defaultValue="json" className="mt-4">
            <TabsList className="bg-slate-800 border-slate-700">
              <TabsTrigger value="json" className="data-[state=active]:bg-slate-700">
                <FileJson className="w-4 h-4 mr-2" />
                JSON
              </TabsTrigger>
              <TabsTrigger value="unity" className="data-[state=active]:bg-slate-700">
                <FileCode className="w-4 h-4 mr-2" />
                Unity C#
              </TabsTrigger>
            </TabsList>

            <TabsContent value="json" className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-white">JSON Format</h4>
                  <p className="text-xs text-slate-400">
                    Standard JSON for storage or custom integrations
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(jsonOutput, 'json')}
                    className="border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    {copied === 'json' ? (
                      <Check className="w-4 h-4 mr-1 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4 mr-1" />
                    )}
                    Copy
                  </Button>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleDownload(
                        jsonOutput,
                        `${graphName.replace(/\s/g, '_')}.json`,
                        'json'
                      )
                    }
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </Button>
                </div>
              </div>
              <ScrollArea className="h-[300px] rounded-lg border border-slate-700 bg-slate-950">
                <pre className="p-4 text-xs text-slate-300 font-mono">
                  {jsonOutput}
                </pre>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="unity" className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-white">Unity ScriptableObject</h4>
                  <p className="text-xs text-slate-400">
                    C# class ready for Unity game engine import
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(unityOutput, 'unity')}
                    className="border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    {copied === 'unity' ? (
                      <Check className="w-4 h-4 mr-1 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4 mr-1" />
                    )}
                    Copy
                  </Button>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleDownload(
                        unityOutput,
                        `${graphName.replace(/\s/g, '')}Graph.cs`,
                        'plain'
                      )
                    }
                    className="bg-violet-600 hover:bg-violet-700"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download .cs
                  </Button>
                </div>
              </div>
              <ScrollArea className="h-[300px] rounded-lg border border-slate-700 bg-slate-950">
                <pre className="p-4 text-xs text-slate-300 font-mono">
                  {unityOutput}
                </pre>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        )}

        <DialogFooter className="mt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            <X className="w-4 h-4 mr-2" />
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
