"use client";

import { FileText, X, ChevronDown } from "lucide-react";
import type { Attachment } from "@/lib/types";
import { useState } from "react";

interface DatasetListProps {
    datasets: Attachment[];
    currentDataset: Attachment | null;
    onSelectDataset: (dataset: Attachment) => void;
    onRemoveDataset: (id: string) => void;
}

export const DatasetList = ({
    datasets,
    currentDataset,
    onSelectDataset,
    onRemoveDataset,
}: DatasetListProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (datasets.length === 0) {
        return null;
    }

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    };

    return (
        <div className="border-b border-white/10 bg-white/5 backdrop-blur-md">
            {/* Header - Always Visible */}
            <div
                className="px-6 py-3 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-400" />
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-white">
                                {datasets.length} Dataset{datasets.length > 1 ? "s" : ""} Uploaded
                            </span>
                            {currentDataset && (
                                <>
                                    <span className="text-white/40">•</span>
                                    <span className="text-xs text-white/60">
                                        Active: {currentDataset.name}
                                    </span>
                                </>
                            )}
                        </div>
                        <span className="text-xs text-white/40">
                            Click to {isExpanded ? "collapse" : "expand"}
                        </span>
                    </div>
                </div>
                <ChevronDown
                    className={`w-4 h-4 text-white/60 transition-transform ${isExpanded ? "rotate-180" : ""
                        }`}
                />
            </div>

            {/* Expanded List */}
            {isExpanded && (
                <div className="px-6 pb-3 space-y-2">
                    {datasets.map((dataset) => (
                        <div
                            key={dataset.id}
                            className={`p-3 rounded-lg border transition-all ${currentDataset?.id === dataset.id
                                    ? "border-blue-500 bg-blue-500/10"
                                    : "border-white/20 bg-white/5 hover:bg-white/10"
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <button
                                    onClick={() => onSelectDataset(dataset)}
                                    className="flex items-center gap-3 flex-1 min-w-0 text-left"
                                >
                                    <div
                                        className={`w-2 h-2 rounded-full ${currentDataset?.id === dataset.id
                                                ? "bg-green-400"
                                                : "bg-white/40"
                                            }`}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-white truncate">
                                                {dataset.name}
                                            </span>
                                            {currentDataset?.id === dataset.id && (
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
                                                    Active
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-white/60">
                                            <span>{formatFileSize(dataset.size)}</span>
                                            {dataset.rows && (
                                                <>
                                                    <span>•</span>
                                                    <span>{dataset.rows.toLocaleString()} rows</span>
                                                </>
                                            )}
                                            {dataset.columns && (
                                                <>
                                                    <span>•</span>
                                                    <span>{dataset.columns.length} columns</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onRemoveDataset(dataset.id);
                                    }}
                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors flex-shrink-0"
                                    aria-label="Remove dataset"
                                >
                                    <X className="w-4 h-4 text-white/60 hover:text-red-400" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
