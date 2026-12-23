"use client";

import { useState } from "react";
import type { FileNode } from "@/types/portfolio";
import { ChevronRight } from "lucide-react";
import { getFileIcons } from "@/utils/format";
import { FaRegFolder, FaRegFolderOpen } from "react-icons/fa";
import { CollapsibleContent } from "../../layout/PanelHeader";

const statusDot: Record<string, string> = {
  live: "bg-[#82b0f2]",
  wip: "bg-amber-400",
  archived: "bg-[#5b657d]",
};

interface TreeNodeProps {
  node: FileNode;
  depth: number;
  onFileSelect: (path: string) => void;
  activePath: string | null;
}

export function TreeNode({ node, depth, onFileSelect, activePath }: TreeNodeProps) {
  const [expanded, setExpanded] = useState(true);
  const isFolder = node.type === "folder";
  const isActive = activePath === node.path;

  const handleClick = () => {
    if (isFolder) setExpanded((e) => !e);
    else onFileSelect(node.path);
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        className={`flex w-full items-center gap-2 py-1.5 pr-2.5 my-0.5 rounded-lg text-[13px] text-left transition-all duration-150 cursor-pointer ${
          isActive
            ? "bg-[#152238] text-[#eef4ff] font-medium border border-[#345182] shadow-[2px_2px_0_0_#0d1626]"
            : "border border-transparent text-[#94a0b8] hover:bg-[#131722] hover:text-foreground hover:border-[#232a3b]"
        }`}
        style={{ paddingLeft: `${depth * 12 + 10}px` }}
      >
        {isFolder ? (
          <ChevronRight
            className={`size-3 shrink-0 text-[#6e7b96] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              expanded ? "rotate-90" : "rotate-0"
            }`}
          />
        ) : (
          <span className="w-3 shrink-0" />
        )}

        {isFolder ? (
          expanded ? (
            <FaRegFolderOpen className="size-3.5 shrink-0 text-[#78a6eb] transition-colors" />
          ) : (
            <FaRegFolder className="size-3.5 shrink-0 text-[#6d7a96] transition-colors" />
          )
        ) : (
          getFileIcons(node.displayExtension)
        )}

        <span className="truncate min-w-0 flex-1">
          {node.name}
          {node.displayExtension && (
            <span
              className={`font-mono text-[11px] ${
                isActive ? "text-[#9dbce8]" : "text-[#636f88]"
              }`}
            >
              {node.displayExtension}
            </span>
          )}
        </span>

        {node.status && (
          <span
            title={node.status}
            className={`ml-auto size-1.5 shrink-0 rounded-full ${statusDot[node.status]}`}
          />
        )}
      </button>

      {isFolder && node.children && (
        <CollapsibleContent collapsed={!expanded}>
          <div>
            {node.children.map((child) => (
              <TreeNode
                key={child.path}
                node={child}
                depth={depth + 1}
                onFileSelect={onFileSelect}
                activePath={activePath}
              />
            ))}
          </div>
        </CollapsibleContent>
      )}
    </div>
  );
}
