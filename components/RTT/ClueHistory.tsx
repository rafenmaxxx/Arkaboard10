"use client";

import type React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, Download } from "lucide-react";
import type { ClueTransaction } from "@/types/game";
import { Button } from "@/components/ui/button";

interface ClueHistoryProps {
  clueHistory: ClueTransaction[];
}

const ClueHistory: React.FC<ClueHistoryProps> = ({ clueHistory }) => {
  // Function to export clue history as CSV
  const exportClueHistory = () => {
    if (clueHistory.length === 0) return;

    // Create CSV header
    let csv = "Team,Clue Type,Cost,Input,Output,Timestamp\n";

    // Add each transaction as a row
    clueHistory.forEach((clue) => {
      const timestamp = new Date(clue.timestamp).toLocaleTimeString();
      csv += `"${clue.team}","${clue.clueType}",${clue.cost},${clue.input || ""},${clue.output},"${timestamp}"\n`;
    });

    // Create download link
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("hidden", "");
    a.setAttribute("href", url);
    a.setAttribute("download", "clue-history.csv");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center text-white">
          <Clock className="h-4 w-4 mr-1" /> Clue History
        </h3>
        {clueHistory.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={exportClueHistory}
            className="h-7 px-2 text-xs text-slate-300 hover:text-white"
          >
            <Download className="h-3 w-3 mr-1" />
            Export
          </Button>
        )}
      </div>

      <ScrollArea className="h-[200px] rounded-md border border-slate-600 p-2">
        {clueHistory.length > 0 ? (
          <div className="space-y-2">
            {clueHistory.map((clue, index) => (
              <div key={index} className="text-sm p-2 bg-slate-700 rounded-md">
                <div className="flex justify-between">
                  <span className="font-medium text-white">{clue.team}</span>
                  <span className="text-red-300">-{clue.cost} pts</span>
                </div>
                <div className="text-slate-200">
                  {clue.clueType}
                  {clue.input !== undefined && `: ${clue.input}`} →{" "}
                  <span className="text-purple-300 font-medium">
                    {clue.output}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {new Date(clue.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400 text-center py-4">
            No clues purchased yet
          </p>
        )}
      </ScrollArea>
    </div>
  );
};

export default ClueHistory;
