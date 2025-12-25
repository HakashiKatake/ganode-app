'use client';

import React, { useState } from 'react';
import { FileText, Upload, X, Sparkles, Loader2 } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const SAMPLE_SCRIPT = `JOHN: I can't believe you're leaving.
SARAH: It's not like I have a choice, John.
JOHN: There's always a choice.
SARAH: Not this time. The company needs me in London.
JOHN: And what about us? What about everything we built?
SARAH: Sometimes we have to sacrifice what we want for what we need.
JOHN: That sounds like something your father would say.
SARAH: Maybe he was right about some things.`;

interface ScriptImportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ScriptImportModal({ open, onOpenChange }: ScriptImportModalProps) {
  const [script, setScript] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { importLinearScript, nodes, edges, addGeneratedBranches, setLoading } = useGraphStore();

  const handleImport = () => {
    if (!script.trim()) return;
    importLinearScript(script);
    setScript('');
    onOpenChange(false);
  };

  const handleLoadSample = () => {
    setScript(SAMPLE_SCRIPT);
  };

  const handleGenerateBranches = async () => {
    if (nodes.length === 0) {
      alert('Import a script first before generating branches');
      return;
    }

    setIsGenerating(true);
    setLoading(true);

    try {
      const response = await fetch('/api/generate-branch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate branches');
      }

      const result = await response.json();
      
      if (result.newNodes && result.newEdges) {
        addGeneratedBranches(result.newNodes, result.newEdges);
      }

      onOpenChange(false);
    } catch (error) {
      console.error('Branch generation error:', error);
      alert('Failed to generate branches. Please check your API configuration.');
    } finally {
      setIsGenerating(false);
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-700 sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-violet-400" />
            Script Import & AI Branching
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Import a linear screenplay and use AI to generate branching paths.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="import" className="mt-4">
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="import" className="data-[state=active]:bg-slate-700">
              <Upload className="w-4 h-4 mr-2" />
              Import
            </TabsTrigger>
            <TabsTrigger value="generate" className="data-[state=active]:bg-slate-700">
              <Sparkles className="w-4 h-4 mr-2" />
              AI Branching
            </TabsTrigger>
          </TabsList>

          <TabsContent value="import" className="mt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-slate-300">
                  Screenplay Text
                </label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLoadSample}
                  className="text-violet-400 hover:text-violet-300 h-7"
                >
                  Load Sample
                </Button>
              </div>
              <Textarea
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder={`Paste your screenplay in format:\nCHARACTER NAME: Dialogue text\nANOTHER CHARACTER: Their response`}
                className="min-h-[200px] bg-slate-800 border-slate-700 text-slate-200 font-mono text-sm"
              />
            </div>

            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
              <h4 className="text-sm font-medium text-slate-300 mb-2">Format Guide</h4>
              <ul className="text-xs text-slate-400 space-y-1">
                <li>• Use ALL CAPS for character names</li>
                <li>• Separate name and dialogue with a colon (:)</li>
                <li>• Each line represents one dialogue node</li>
                <li>• Imported nodes are marked as "Canon" (solid border)</li>
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="generate" className="mt-4 space-y-4">
            <div className="bg-gradient-to-br from-violet-500/10 to-purple-500/10 rounded-lg p-4 border border-violet-500/30">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-violet-500/20 rounded-lg">
                  <Sparkles className="w-5 h-5 text-violet-400" />
                </div>
                <div>
                  <h4 className="font-medium text-white mb-1">
                    AI Branch Generation
                  </h4>
                  <p className="text-sm text-slate-400">
                    Analyze your linear dialogue and identify moments where 
                    characters could have made different choices. The AI will 
                    generate alternative paths as "What If" scenarios.
                  </p>
                </div>
              </div>
            </div>

            {nodes.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">Import a script first to enable AI branching</p>
              </div>
            ) : (
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-slate-300">Current Graph</span>
                  <span className="text-xs text-slate-500">
                    {nodes.length} nodes, {edges.length} edges
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  The AI will analyze these nodes and suggest up to 3 pivot 
                  points where alternate dialogue branches can emerge.
                </p>
              </div>
            )}

            <Button
              onClick={handleGenerateBranches}
              disabled={nodes.length === 0 || isGenerating}
              className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating Branches...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate "What If" Branches
                </>
              )}
            </Button>
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={!script.trim()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Upload className="w-4 h-4 mr-2" />
            Import Script
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
