'use client';

import { useState, useEffect } from 'react';
import { Copy, Check, Globe, Lock, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface ShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
}

export default function ShareModal({ open, onOpenChange, projectId }: ShareModalProps) {
  const [isPublic, setIsPublic] = useState(false);
  const [shareId, setShareId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const shareUrl = shareId 
    ? `${window.location.origin}/view/${shareId}` 
    : null;

  useEffect(() => {
    if (open) {
      fetchShareStatus();
    }
  }, [open, projectId]);

  const fetchShareStatus = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      if (res.ok) {
        const data = await res.json();
        setIsPublic(data.project.isPublic || false);
        setShareId(data.project.shareId || null);
      }
    } catch (error) {
      console.error('Error fetching share status:', error);
    }
  };

  const togglePublic = async () => {
    setLoading(true);
    try {
      const newShareId = !isPublic && !shareId 
        ? Math.random().toString(36).substring(2, 10) 
        : shareId;

      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isPublic: !isPublic,
          shareId: newShareId,
        }),
      });

      if (res.ok) {
        setIsPublic(!isPublic);
        setShareId(newShareId);
        toast.success(isPublic ? 'Project is now private' : 'Project is now public');
      }
    } catch (error) {
      toast.error('Failed to update sharing settings');
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-700 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Share2Icon className="w-5 h-5 text-cyan-400" />
            Share Project
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Share your dialogue graph with others
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Public Toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <div className="flex items-center gap-3">
              {isPublic ? (
                <Globe className="w-5 h-5 text-emerald-400" />
              ) : (
                <Lock className="w-5 h-5 text-slate-400" />
              )}
              <div>
                <p className="text-sm font-medium text-white">
                  {isPublic ? 'Public' : 'Private'}
                </p>
                <p className="text-xs text-slate-400">
                  {isPublic 
                    ? 'Anyone with the link can view' 
                    : 'Only you can access this project'
                  }
                </p>
              </div>
            </div>
            <Switch
              checked={isPublic}
              onCheckedChange={togglePublic}
              disabled={loading}
            />
          </div>

          {/* Share Link */}
          {isPublic && shareUrl && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Share Link</label>
              <div className="flex gap-2">
                <Input
                  value={shareUrl}
                  readOnly
                  className="bg-slate-800 border-slate-700 text-slate-300 text-sm"
                />
                <Button
                  onClick={copyLink}
                  variant="outline"
                  className="border-slate-700 text-slate-300 hover:bg-slate-800 shrink-0"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Open in new tab */}
          {isPublic && shareUrl && (
            <Button
              variant="outline"
              className="w-full border-slate-700 text-slate-300 hover:bg-slate-800"
              onClick={() => window.open(shareUrl, '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Open in New Tab
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Share2Icon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}
