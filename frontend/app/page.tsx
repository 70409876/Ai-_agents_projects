"use client";

import { useState, useCallback } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { ChatArea } from "@/components/ChatArea";
import { InputBar } from "@/components/InputBar";
import { DatasetList } from "@/components/DatasetList";
/*import { QuickChips } from "@/components/QuickChips";*/
import { mockChatThreads } from "@/lib/mockData";
import type { Message, ChatThread, Attachment } from "@/lib/types";
import { generateMockPayload } from "@/lib/mockData";
import { apiClient } from "@/lib/api-client";

const quickChips = [
  "Deep dive into Asia's growth",
  "Compare with Q3 data",
  "Generate forecast for Q1",
];

export default function Home() {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [currentDataset, setCurrentDataset] = useState<Attachment | null>(null);
  const [uploadedDatasets, setUploadedDatasets] = useState<Attachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const currentThread = threads.find((t) => t.id === currentThreadId);

  const handleSelectChat = useCallback((threadId: string) => {
    setCurrentThreadId(threadId);
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const handleNewChat = useCallback(() => {
    const newThread: ChatThread = {
      id: Date.now().toString(),
      title: "New Analysis",
      subtitle: "Start a new conversation",
      messages: [],
    };
    setThreads((prev) => [newThread, ...prev]);
    setCurrentThreadId(newThread.id);
  }, []);

  const handleDeleteChat = useCallback(
    (threadId: string) => {
      setThreads((prev) => {
        const filtered = prev.filter((t) => t.id !== threadId);
        if (currentThreadId === threadId) {
          setCurrentThreadId(filtered[0]?.id ?? null);
        }
        return filtered;
      });
    },
    [currentThreadId]
  );

  const handleRenameChat = useCallback((threadId: string) => {
    const newTitle = window.prompt("Edit chat title");
    if (!newTitle || !newTitle.trim()) return;
    const trimmed = newTitle.trim();
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId ? { ...thread, title: trimmed } : thread
      )
    );
  }, []);

  const handleSend = useCallback(
    async (text: string) => {
      if (!currentDataset) {
        const warningMessage: Message = {
          id: `msg-${Date.now()}`,
          role: "assistant",
          content:
            "Please upload a dataset first to start analyzing your data. Use the upload button beside the message input to add your CSV or Excel file.",
          timestamp: Date.now(),
        };

        if (!currentThreadId) {
          const newThread: ChatThread = {
            id: Date.now().toString(),
            title: "New Analysis",
            subtitle: "Start a new conversation",
            messages: [warningMessage],
          };
          setThreads((prev) => [newThread, ...prev]);
          setCurrentThreadId(newThread.id);
        } else {
          setThreads((prev) =>
            prev.map((thread) =>
              thread.id === currentThreadId
                ? { ...thread, messages: [...thread.messages, warningMessage] }
                : thread
            )
          );
        }
        return;
      }

      if (!currentThreadId) {
        handleNewChat();
        return;
      }

      const userMessage: Message = {
        id: `msg-${Date.now()}`,
        role: "user",
        content: text,
        timestamp: Date.now(),
      };

      setThreads((prev) =>
        prev.map((thread) =>
          thread.id === currentThreadId
            ? { ...thread, messages: [...thread.messages, userMessage] }
            : thread
        )
      );

      setIsTyping(true);

      try {
        const conversationHistory = currentThread?.messages
          .filter((m) => m.role === "user" || m.role === "assistant")
          .map((m) => ({
            role: m.role,
            content: m.content,
          })) || [];

        const response = await apiClient.analyzeData(
          currentDataset.datasetId || currentDataset.id,
          text,
          conversationHistory
        );

        const assistantMessage: Message = {
          id: `msg-${Date.now() + 1}`,
          role: "assistant",
          content: response.content || `Based on your dataset "${currentDataset.name}", here's the analysis you requested:`,
          timestamp: Date.now(),
          payload: response.payload,
        };

        setThreads((prev) =>
          prev.map((thread) =>
            thread.id === currentThreadId
              ? { ...thread, messages: [...thread.messages, assistantMessage] }
              : thread
          )
        );
      } catch (error) {
        console.error("Analysis error:", error);
        const errorMessage: Message = {
          id: `msg-${Date.now() + 1}`,
          role: "assistant",
          content: `Sorry, I encountered an error while analyzing your data: ${error instanceof Error ? error.message : "Unknown error"}. Please try again.`,
          timestamp: Date.now(),
        };

        setThreads((prev) =>
          prev.map((thread) =>
            thread.id === currentThreadId
              ? { ...thread, messages: [...thread.messages, errorMessage] }
              : thread
          )
        );
      } finally {
        setIsTyping(false);
      }
    },
    [currentThreadId, currentDataset, handleNewChat]
  );

  const handleSelectChip = useCallback(
    (text: string) => {
      handleSend(text);
    },
    [handleSend]
  );

  const handleDatasetUpload = useCallback(async (files: File[]) => {
    setIsUploading(true);
    try {
      const uploadResults = await apiClient.uploadMultipleDatasets(files);

      const newDatasets: Attachment[] = [];

      for (const result of uploadResults.uploads) {
        if (result.success) {
          const dataset: Attachment = {
            id: result.dataset_id,
            name: result.filename,
            size: files.find(f => f.name === result.filename)?.size || 0,
            type: files.find(f => f.name === result.filename)?.type || "",
            datasetId: result.dataset_id,
            rows: result.rows,
            columns: result.columns,
          };
          newDatasets.push(dataset);
        }
      }

      if (newDatasets.length > 0) {
        setUploadedDatasets((prev) => [...prev, ...newDatasets]);

        // Auto-select the first uploaded dataset
        setCurrentDataset(newDatasets[0]);

        // Show success message
        const successCount = newDatasets.length;
        const failCount = uploadResults.summary.failed;

        let welcomeContent = `Great! I've loaded ${successCount} dataset${successCount > 1 ? 's' : ''}`;
        if (failCount > 0) {
          welcomeContent += ` (${failCount} failed)`;
        }
        welcomeContent += `. Currently analyzing: "${newDatasets[0].name}" (${newDatasets[0].rows} rows, ${newDatasets[0].columns?.length || 0} columns).\n\nYou can now ask me questions about your data. Try asking things like:\n\n• "What are the key insights from this data?"\n• "Show me a summary of the data"\n• "What trends do you see?"\n• "Analyze the top performers"`;

        if (!currentThreadId) {
          const welcomeThread: ChatThread = {
            id: Date.now().toString(),
            title: "New Analysis",
            subtitle: newDatasets[0].name,
            messages: [
              {
                id: `msg-${Date.now()}`,
                role: "assistant",
                content: welcomeContent,
                timestamp: Date.now(),
              },
            ],
          };
          setThreads((prev) => [welcomeThread, ...prev]);
          setCurrentThreadId(welcomeThread.id);
        } else {
          const welcomeMessage: Message = {
            id: `msg-${Date.now()}`,
            role: "assistant",
            content: welcomeContent,
            timestamp: Date.now(),
          };
          setThreads((prev) =>
            prev.map((thread) =>
              thread.id === currentThreadId
                ? { ...thread, messages: [...thread.messages, welcomeMessage] }
                : thread
            )
          );
        }
      }

      if (uploadResults.summary.failed > 0) {
        const failedFiles = uploadResults.uploads
          .filter(r => !r.success)
          .map(r => `${r.filename}: ${r.error}`)
          .join('\n');
        alert(`Some files failed to upload:\n\n${failedFiles}`);
      }
    } catch (error) {
      console.error("Upload error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";

      alert(
        `Failed to upload datasets: ${errorMessage}\n\nTroubleshooting:\n1. Make sure backend is running (python api_server.py)\n2. Check browser console (F12) for details\n3. Verify file format (CSV, XLSX, XLSM)`
      );
    } finally {
      setIsUploading(false);
    }
  }, [currentThreadId]);

  const handleRemoveDataset = useCallback((datasetId: string) => {
    setUploadedDatasets((prev) => prev.filter((d) => d.id !== datasetId));
    if (currentDataset?.id === datasetId) {
      // If removing current dataset, select another one or set to null
      setUploadedDatasets((datasets) => {
        const remaining = datasets.filter((d) => d.id !== datasetId);
        if (remaining.length > 0) {
          setCurrentDataset(remaining[0]);
        } else {
          setCurrentDataset(null);
        }
        return remaining;
      });
    }
  }, [currentDataset]);

  const handleSelectDataset = useCallback((dataset: Attachment) => {
    setCurrentDataset(dataset);

    // Show message that dataset was switched
    if (currentThreadId) {
      const switchMessage: Message = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        content: `Switched to dataset "${dataset.name}" (${dataset.rows} rows, ${dataset.columns?.length || 0} columns). You can now ask questions about this data.`,
        timestamp: Date.now(),
      };
      setThreads((prev) =>
        prev.map((thread) =>
          thread.id === currentThreadId
            ? { ...thread, messages: [...thread.messages, switchMessage] }
            : thread
        )
      );
    }
  }, [currentThreadId]);

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header currentDataset={currentDataset} />
      <DatasetList
        datasets={uploadedDatasets}
        currentDataset={currentDataset}
        onSelectDataset={handleSelectDataset}
        onRemoveDataset={handleRemoveDataset}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          threads={threads}
          currentThreadId={currentThreadId}
          isCollapsed={isSidebarCollapsed}
          onSelectThread={handleSelectChat}
          onToggleCollapse={handleToggleSidebar}
          onNewChat={handleNewChat}
          onDeleteThread={handleDeleteChat}
          onRenameThread={handleRenameChat}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <ChatArea
            messages={currentThread?.messages || []}
            isTyping={isTyping}
          />
          <InputBar
            onSend={handleSend}
            onUploadDataset={handleDatasetUpload}
            currentDataset={currentDataset}
          />
        </div>
      </div>
    </div>
  );
}
