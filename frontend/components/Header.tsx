"use client";

import { Button } from "./ui/button";
import { FileText, Share2 } from "lucide-react";
import type { Attachment } from "@/lib/types";

interface HeaderProps {
  currentDataset: Attachment | null;
}

export const Header = ({ currentDataset }: HeaderProps) => {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-white/10 backdrop-blur-md bg-gradient-to-r from-slate-900/80 to-navy-900/80">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
          <div className="w-6 h-6 bg-white rounded-sm opacity-90" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">DataLens</h1>
          <p className="text-xs text-white/60 uppercase tracking-wider">
            Analytics Platform
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          className="h-8 px-4 text-xs rounded-full"
          aria-label="Export data"
          disabled={!currentDataset}
        >
          Export
        </Button>
        <Button
          variant="outline"
          className="h-8 px-4 text-xs rounded-full"
          aria-label="Share analysis"
          disabled={!currentDataset}
        >
          <Share2 className="w-3 h-3 mr-1" />
          Share
        </Button>
      </div>
    </header>
  );
};
