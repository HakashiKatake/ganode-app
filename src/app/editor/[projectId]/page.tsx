'use client';

import { useState, useEffect, use } from 'react';
import { useAuth, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Workflow, ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import DialogueGraph from '@/components/graph/DialogueGraph';
import { useGraphStore } from '@/store/graphStore';
import { toast } from 'sonner';

export default function EditorPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const { userId } = useAuth();
  const router = useRouter();
  const [projectName, setProjectName] = useState('Loading...');
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  
  const { nodes, edges, setNodes, setEdges, setGraphName, resetGraph } = useGraphStore();

  // Load project on mount
  useEffect(() => {
    const loadProject = async () => {
      // Reset graph state before loading new project
      resetGraph();
      
      try {
        const res = await fetch(`/api/projects/${projectId}`);
        if (res.ok) {
          const data = await res.json();
          setProjectName(data.project.name);
          setGraphName(data.project.name);
          if (data.project.nodes?.length) {
            setNodes(data.project.nodes);
          }
          if (data.project.edges?.length) {
            setEdges(data.project.edges);
          }
        } else {
          toast.error('Failed to load project');
          router.push('/dashboard');
        }
      } catch (error) {
        console.error('Error loading project:', error);
        router.push('/dashboard');
      }
      setLoaded(true);
    };

    loadProject();
  }, [projectId]);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!loaded) return;
    
    const interval = setInterval(() => {
      saveProject(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [nodes, edges, loaded]);

  const saveProject = async (silent = false) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: projectName,
          nodes,
          edges,
        }),
      });

      if (res.ok && !silent) {
        toast.success('Project saved');
      }
    } catch (error) {
      if (!silent) {
        toast.error('Failed to save project');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleNameSubmit = () => {
    if (tempName.trim()) {
      setProjectName(tempName.trim());
      setGraphName(tempName.trim());
    }
    setEditingName(false);
  };

  if (!loaded) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0d0f12]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
          <p className="text-slate-400">Loading project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#0d0f12]">
      {/* Editor Header - Minimal */}
      <header className="h-12 bg-[#0d0f12]/80 backdrop-blur-xl border-b border-slate-800/50 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-800">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          
          <div className="flex items-center gap-2">
            <div className="p-1 bg-gradient-to-br from-cyan-500 to-emerald-500 rounded">
              <Workflow className="w-3.5 h-3.5 text-white" />
            </div>
            
            {editingName ? (
              <Input
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onBlur={handleNameSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                className="h-7 w-48 bg-slate-800 border-slate-700 text-white text-sm"
                autoFocus
              />
            ) : (
              <button
                onClick={() => {
                  setTempName(projectName);
                  setEditingName(true);
                }}
                className="text-white font-medium text-sm hover:text-slate-300 transition-colors"
              >
                {projectName}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => saveProject()}
            disabled={saving}
            className="h-8 text-slate-400 hover:text-white hover:bg-slate-800"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 mr-1.5" />
            )}
            Save
          </Button>
          
          <div className="w-px h-5 bg-slate-700" />
          
          <UserButton 
            appearance={{
              elements: {
                avatarBox: 'w-7 h-7',
              }
            }}
          />
        </div>
      </header>

      {/* Graph Canvas */}
      <main className="flex-1">
        <DialogueGraph projectId={projectId} />
      </main>
    </div>
  );
}
