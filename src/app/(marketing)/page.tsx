import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Workflow, Sparkles, GitBranch, Zap, ArrowRight, Users, Shield, Globe, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function LandingPage() {
  const { userId } = await auth();
  
  // Redirect to dashboard if already signed in
  if (userId) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-[#0d0f12]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0d0f12]/80 backdrop-blur-xl border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-cyan-500 to-emerald-500 rounded-xl">
                <Workflow className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Ganode</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/sign-in">
                <Button variant="ghost" className="text-slate-300 hover:text-white">
                  Sign In
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button className="bg-cyan-600 hover:bg-cyan-500 text-white">
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4" />
            AI-Powered Dialogue Design
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Build Interactive
            <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent"> Narratives </span>
            Visually
          </h1>
          
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
            Design branching dialogue trees, apply AI-powered style transfers, and export to Unity or JSON. 
            The modern editor for game writers and narrative designers.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <Link href="/sign-up">
              <Button size="lg" className="bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-cyan-900/30">
                Start Building Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button size="lg" variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800 px-8 py-6 text-lg rounded-xl">
                Sign In to Dashboard
              </Button>
            </Link>
          </div>

          {/* Guest Mode CTA */}
          <div className="mt-8 pt-8 border-t border-slate-800/50">
            <p className="text-slate-500 text-sm mb-4">Don't want to create an account?</p>
            <Link href="/create">
              <Button variant="ghost" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10">
                <Play className="w-4 h-4 mr-2" />
                Create a project for free (no signup required)
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 border-t border-slate-800/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            Everything You Need for Narrative Design
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<GitBranch className="w-6 h-6" />}
              title="Visual Branching"
              description="Drag-and-drop node editor with multiple node types for complex dialogue trees."
              color="from-emerald-500 to-cyan-500"
            />
            <FeatureCard
              icon={<Sparkles className="w-6 h-6" />}
              title="AI Style Transfer"
              description="Transform dialogue into different styles: Pirate, Cyberpunk, Shakespeare, and more."
              color="from-violet-500 to-purple-500"
            />
            <FeatureCard
              icon={<Zap className="w-6 h-6" />}
              title="One-Click Export"
              description="Export to Unity ScriptableObjects or JSON for any game engine."
              color="from-orange-500 to-amber-500"
            />
            <FeatureCard
              icon={<Users className="w-6 h-6" />}
              title="Workspaces"
              description="Organize your projects into workspaces. Create, edit, and manage multiple graphs."
              color="from-blue-500 to-cyan-500"
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6" />}
              title="Secure & Private"
              description="Your projects are private by default. Share only when you're ready."
              color="from-red-500 to-pink-500"
            />
            <FeatureCard
              icon={<Globe className="w-6 h-6" />}
              title="Share & Collaborate"
              description="Generate shareable links to collaborate with your team."
              color="from-teal-500 to-emerald-500"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-slate-800/50">
        <div className="max-w-6xl mx-auto text-center text-slate-500 text-sm">
          <p>© 2024 Ganode. Built for game writers and narrative designers.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, color }: { 
  icon: React.ReactNode; 
  title: string; 
  description: string; 
  color: string;
}) {
  return (
    <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800/50 hover:border-slate-700/50 transition-all group">
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    </div>
  );
}
