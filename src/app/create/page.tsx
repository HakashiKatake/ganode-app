'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Workflow, ArrowLeft, Save, Share2, Settings, Loader2, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import DialogueGraph from '@/components/graph/DialogueGraph';
import { useGraphStore } from '@/store/graphStore';
import SettingsModal from '@/components/graph/SettingsModal';
import { 
  saveGuestProject, 
  loadGuestProject, 
  generateGuestProjectId,
  GuestProject 
} from '@/lib/guestStorage';
import { toast } from 'sonner';
import Link from 'next/link';

export default function CreatePage() {
  const router = useRouter();
  const [projectId, setProjectId] = useState<string>('');
  const [projectName, setProjectName] = useState('Untitled Project');
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [saving, setSaving] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  
  const { nodes, edges, setNodes, setEdges, setGraphName, resetGraph } = useGraphStore();

  // Initialize - check for existing project ID in URL or create new
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const existingId = urlParams.get('id');
    
    // Reset graph state first
    resetGraph();
    
    if (existingId) {
      // Load existing guest project
      const project = loadGuestProject(existingId);
      if (project) {
        setProjectId(existingId);
        setProjectName(project.name);
        setGraphName(project.name);
        if (project.nodes?.length) {
          setNodes(project.nodes);
        }
        if (project.edges?.length) {
          setEdges(project.edges);
        }
      } else {
        // Project not found, create new
        const newId = generateGuestProjectId();
        setProjectId(newId);
        router.replace(`/create?id=${newId}`);
      }
    } else {
      // Create new guest project
      const newId = generateGuestProjectId();
      setProjectId(newId);
      router.replace(`/create?id=${newId}`);
    }
    
    setLoaded(true);
  }, []);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!loaded || !projectId) return;
    
    const interval = setInterval(() => {
      saveProject(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [nodes, edges, loaded, projectId]);

  const saveProject = useCallback(async (silent = false) => {
    if (!projectId) return;
    
    setSaving(true);
    try {
      const project: GuestProject = {
        id: projectId,
        name: projectName,
        nodes,
        edges,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      saveGuestProject(project);
      
      if (!silent) {
        toast.success('Project saved locally');
      }
    } catch (error) {
      if (!silent) {
        toast.error('Failed to save project');
      }
    } finally {
      setSaving(false);
    }
  }, [projectId, projectName, nodes, edges]);

  const handleNameSubmit = () => {
    if (tempName.trim()) {
      setProjectName(tempName.trim());
      setGraphName(tempName.trim());
    }
    setEditingName(false);
  };

  const handleSignInToShare = () => {
    // Save current project first
    saveProject(true);
    // Redirect to sign in
    router.push('/sign-in');
  };

  if (!loaded) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0d0f12]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
          <p className="text-slate-400">Loading editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#0d0f12]">
      {/* Editor Header */}
      <header className="h-14 bg-[#0d0f12]/80 backdrop-blur-xl border-b border-slate-800/50 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-gradient-to-br from-cyan-500 to-emerald-500 rounded-lg">
              <Workflow className="w-4 h-4 text-white" />
            </div>
            
            {editingName ? (
              <Input
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onBlur={handleNameSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                className="h-8 w-48 bg-slate-800 border-slate-700 text-white text-sm"
                autoFocus
              />
            ) : (
              <button
                onClick={() => {
                  setTempName(projectName);
                  setEditingName(true);
                }}
                className="text-white font-semibold hover:text-slate-300 transition-colors"
              >
                {projectName}
              </button>
            )}

            <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">Guest Mode</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => saveProject()}
            disabled={saving}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save
          </Button>
          
          <Button
            size="sm"
            onClick={handleSignInToShare}
            className="bg-cyan-600 hover:bg-cyan-500 text-white"
          >
            <LogIn className="w-4 h-4 mr-2" />
            Sign in to share
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSettingsOpen(true)}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Graph Canvas */}
      <main className="flex-1">
        <DialogueGraph isGuest />
      </main>

      {/* Modals */}
      <SettingsModal 
        open={settingsOpen} 
        onOpenChange={setSettingsOpen}
      />
    </div>
  );
}
