import type { Metadata } from "next";
import { ClerkProvider } from '@clerk/nextjs'
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "./globals.css";
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: "Ganode - Visual Narrative Graph Editor",
  description: "Build interactive dialogue trees with AI-powered branching and style transfer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: '#00cccc',
          colorBackground: '#0d0f12',
          colorInputBackground: '#1a1d23',
          colorInputText: '#ffffff',
          colorText: '#ffffff',
        },
        elements: {
          card: 'bg-slate-900 border-slate-700',
          headerTitle: 'text-white',
          headerSubtitle: 'text-slate-400',
          socialButtonsBlockButton: 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700',
          formFieldLabel: 'text-slate-300',
          formFieldInput: 'bg-slate-800 border-slate-700 text-white',
          footerActionLink: 'text-cyan-400 hover:text-cyan-300',
        }
      }}
    >
      <html lang="en">
        <body className="font-sans antialiased bg-[#0d0f12] text-slate-200" style={{ fontFamily: "'Inter', sans-serif" }}>
          {children}
          <Toaster theme="dark" position="top-right" richColors />
        </body>
      </html>
    </ClerkProvider>
  );
}
