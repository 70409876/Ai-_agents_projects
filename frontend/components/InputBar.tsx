"use client";

import { useState, useRef, DragEvent } from "react";
import { Input } from "./ui/input";
import { Send, Upload, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Attachment } from "@/lib/types";

interface InputBarProps {
  onSend: (text: string) => void;
  onUploadDataset?: (files: File[]) => void;
  currentDataset?: Attachment | null;
}

export const InputBar = ({
  onSend,
  onUploadDataset,
  currentDataset,
}: InputBarProps) => {
  const [inputValue, setInputValue] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const datasetInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleSend = () => {
    if (inputValue.trim()) {
      onSend(inputValue.trim());
      setInputValue("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleDatasetInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0 && onUploadDataset) {
      const validTypes = [
        "text/csv",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ];
      const validExtensions = [".csv", ".xlsx", ".xlsm"];

      const validFiles = files.filter((file) => {
        const fileExtension = file.name
          .substring(file.name.lastIndexOf("."))
          .toLowerCase();
        return (
          validTypes.includes(file.type) ||
          validExtensions.includes(fileExtension)
        );
      });

      if (validFiles.length < files.length) {
        alert("Some files were skipped. Only CSV, XLSX, and XLSM files are supported.");
      }

      if (validFiles.length > 0) {
        setSelectedFiles(validFiles);
      }
    }
    if (datasetInputRef.current) {
      datasetInputRef.current.value = "";
    }
  };

  const handleUploadFiles = () => {
    if (selectedFiles.length > 0 && onUploadDataset) {
      onUploadDataset(selectedFiles);
      setSelectedFiles([]);
    }
  };

  const handleClearFiles = () => {
    setSelectedFiles([]);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0 && onUploadDataset) {
      const validExtensions = [".csv", ".xlsx", ".xlsm"];
      const validFiles = files.filter((file) => {
        const fileExtension = file.name
          .substring(file.name.lastIndexOf("."))
          .toLowerCase();
        return validExtensions.includes(fileExtension);
      });
      if (validFiles.length > 0) {
        setSelectedFiles(validFiles);
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="border-t border-white/10 backdrop-blur-md bg-gradient-to-r from-slate-900/80 to-navy-900/80">
      {/* Dataset Status Bar */}
      <div className="px-6 py-2 flex justify-center border-b border-white/10">
        {currentDataset ? (
          <div className="flex items-center gap-2 text-sm text-white/80">
            <FileText className="w-4 h-4" />
            <span>{currentDataset.name}</span>
            <span className="text-white/40">•</span>
            <span className="text-white/60">Ready</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-white/60">
            <FileText className="w-4 h-4" />
            <span>No dataset uploaded</span>
          </div>
        )}
      </div>

      {/* Selected Files Preview */}
      {selectedFiles.length > 0 && (
        <div className="px-6 py-2 border-b border-white/10 bg-white/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-white/80">
              {selectedFiles.length} file{selectedFiles.length > 1 ? "s" : ""} selected
            </span>
            <button
              onClick={handleClearFiles}
              className="text-xs text-white/60 hover:text-white"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-2 py-1 rounded bg-white/10 text-xs text-white/80"
              >
                <FileText className="w-3 h-3" />
                <span className="max-w-[150px] truncate">{file.name}</span>
                <span className="text-white/60">{formatFileSize(file.size)}</span>
              </div>
            ))}
          </div>
          <button
            onClick={handleUploadFiles}
            className="mt-2 w-full py-1.5 rounded bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white text-sm font-medium transition-all"
          >
            Upload {selectedFiles.length} File{selectedFiles.length > 1 ? "s" : ""}
          </button>
        </div>
      )}

      {/* Input Area */}
      <div className="px-6 py-4">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative flex items-center gap-2",
            isDragging && "opacity-50"
          )}
        >
          <input
            ref={datasetInputRef}
            type="file"
            accept=".csv,.xlsx,.xlsm"
            multiple
            onChange={handleDatasetInputChange}
            className="hidden"
            aria-label="Upload dataset"
          />

          <div className="absolute left-3 z-10 flex items-center gap-3">
            {onUploadDataset && (
              <button
                onClick={() => datasetInputRef.current?.click()}
                className="text-blue-300 hover:text-blue-100 transition-colors"
                aria-label="Upload dataset"
                title="Upload multiple datasets"
              >
                <Upload className="w-5 h-5" />
              </button>
            )}
          </div>

          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about your data..."
            className="pl-20 pr-20 focus-visible:ring-blue-500 focus-visible:shadow-lg focus-visible:shadow-blue-500/50"
            aria-label="Message input"
          />

          <button
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className="absolute right-2 z-10 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-blue-500/50 transition-all hover:scale-105"
            aria-label="Send message"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};
