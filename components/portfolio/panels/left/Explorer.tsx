"use client";

import { FileTree } from "./FileTree";
import { PanelHeader } from "../../layout/PanelHeader";

interface LeftSidebarProps {
  onFileSelect: (path: string) => void;
  activePath: string | null;
}

export const Explorer = ({ onFileSelect, activePath }: LeftSidebarProps) => {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-3.5 pb-1 shrink-0">
        <PanelHeader title="Explorer" tone="katana" />
      </div>
      <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-panel pb-3 px-2">
        <FileTree onFileSelect={onFileSelect} activePath={activePath} />
      </div>
    </div>
  );
};
