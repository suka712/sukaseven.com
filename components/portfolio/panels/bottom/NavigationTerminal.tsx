"use client";

import { useState, useRef, useEffect } from "react";
import { TerminalLine } from "./TerminalLine";
import { PanelHeader } from "../../layout/PanelHeader";
import { fileTree } from "@/content/explorerLinks";
import type { FileNode } from "@/types/portfolio";

interface HistoryEntry {
  prompt: string;
  content: string;
}

interface NavigationTerminalProps {
  onFileSelect: (path: string) => void;
  onPing: () => void;
}

const HELP_TEXT = `available commands:
  help          show this message
  ls [path]     list directory contents
  cat <file>    view file content
  cd <dir>      change directory
  whoami        who am i
  open <name>   open project in new tab
  ping          ping khiem's phone
  clear         clear terminal`;

const WHOAMI_TEXT = `visitor@sukaseven.com
welcome to the war room. look around.`;

function findNode(tree: FileNode[], path: string): FileNode | null {
  for (const node of tree) {
    if (node.path === path) return node;
    if (node.children) {
      const found = findNode(node.children, path);
      if (found) return found;
    }
  }
  return null;
}

function listDir(tree: FileNode[], path: string): string {
  if (!path) {
    return tree.map((n) => n.name + (n.type === "folder" ? "/" : "")).join("  ");
  }
  const node = findNode(tree, path);
  if (!node) return `ls: ${path}: no such directory`;
  if (node.type === "file") return node.name;
  if (!node.children) return "";
  return node.children
    .map((n) => n.name + (n.type === "folder" ? "/" : ""))
    .join("  ");
}

const projectUrls: Record<string, string> = {
  katanaid: "https://katanaid.com",
  "katana-id": "https://katanaid.com",
  caphene: "https://caphene.space",
  anyudock: "https://anyudock.cloud",
  anyu: "https://anyudock.cloud",
  inyeon: "https://inyeon-upstream.vercel.app",
  retsu: "https://github.com/suka712/retsu",
  hasaki: "https://github.com/suka712/hasaki-go",
  tuna: "https://github.com/suka712/tuna-slides-translator",
  anvago: "https://github.com/suka712/anvago-travel-planning",
  wanderscript: "https://github.com/suka712/wanderscript-text-to-motion",
  tldraw: "https://tldraw.sukaseven.com",
};

export function NavigationTerminal({ onFileSelect, onPing }: NavigationTerminalProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([
    { prompt: "$", content: 'type "help" for available commands' },
  ]);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState("");
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [cmdHistoryIdx, setCmdHistoryIdx] = useState(-1);
  const [cursorPos, setCursorPos] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const addOutput = (content: string, prompt = "") => {
    setHistory((h) => [...h, { prompt, content }]);
  };

  const processCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setCmdHistory((h) => [...h, trimmed]);
    setCmdHistoryIdx(-1);
    setCursorPos(0);
    setHistory((h) => [...h, { prompt: "$", content: trimmed }]);

    const [cmd, ...args] = trimmed.split(/\s+/);
    const arg = args.join(" ");

    switch (cmd) {
      case "help":
        addOutput(HELP_TEXT);
        break;

      case "ls": {
        const target = arg ? (cwd ? `${cwd}/${arg}` : arg) : cwd;
        addOutput(listDir(fileTree, target));
        break;
      }

      case "cat": {
        if (!arg) {
          addOutput("cat: missing operand");
          break;
        }
        const filePath = cwd ? `${cwd}/${arg}` : arg;
        const node = findNode(fileTree, filePath);
        if (!node) {
          addOutput(`cat: ${arg}: no such file`);
        } else if (node.type === "folder") {
          addOutput(`cat: ${arg}: is a directory`);
        } else {
          onFileSelect(filePath);
          addOutput(`opening ${arg} in central panel...`);
        }
        break;
      }

      case "cd": {
        if (!arg || arg === "~" || arg === "/") {
          setCwd("");
          addOutput("");
          break;
        }
        if (arg === "..") {
          setCwd((c) => c.split("/").slice(0, -1).join("/"));
          addOutput("");
          break;
        }
        const targetPath = cwd ? `${cwd}/${arg}` : arg;
        const dirNode = findNode(fileTree, targetPath);
        if (!dirNode) {
          addOutput(`cd: ${arg}: no such directory`);
        } else if (dirNode.type !== "folder") {
          addOutput(`cd: ${arg}: not a directory`);
        } else {
          setCwd(targetPath);
          addOutput("");
        }
        break;
      }

      case "whoami":
        addOutput(WHOAMI_TEXT);
        break;

      case "open": {
        if (!arg) {
          addOutput("open: specify a project name");
          break;
        }
        const url = projectUrls[arg];
        if (url) {
          window.open(url, "_blank");
          addOutput(`opening ${arg}...`);
        } else {
          addOutput(`open: ${arg}: unknown project`);
        }
        break;
      }

      case "ping":
        onPing();
        addOutput("pinging khiem's phone...");
        break;

      case "clear":
        setHistory([]);
        break;

      default:
        addOutput(`command not found: ${cmd}. try "help"`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      processCommand(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const newIdx =
        cmdHistoryIdx === -1
          ? cmdHistory.length - 1
          : Math.max(0, cmdHistoryIdx - 1);
      setCmdHistoryIdx(newIdx);
      setInput(cmdHistory[newIdx]);
      setCursorPos(cmdHistory[newIdx].length);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cmdHistoryIdx === -1) return;
      const newIdx = cmdHistoryIdx + 1;
      if (newIdx >= cmdHistory.length) {
        setCmdHistoryIdx(-1);
        setInput("");
        setCursorPos(0);
      } else {
        setCmdHistoryIdx(newIdx);
        setInput(cmdHistory[newIdx]);
        setCursorPos(cmdHistory[newIdx].length);
      }
    }
  };

  const promptText = cwd ? `${cwd} $` : "$";

  return (
    <div
      className="flex flex-col h-full cursor-text px-4 py-3"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="shrink-0 mb-2">
        <PanelHeader title="Terminal" tone="katana" />
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-panel rounded-lg bg-[#0b0d13] border border-[#232a3a] px-3 py-2.5 space-y-1 font-mono shadow-[inset_0_2px_0_rgba(0,0,0,0.45)]">
        {history.map((entry, i) => (
          <TerminalLine
            key={i}
            prompt={entry.prompt}
            content={entry.content}
          />
        ))}
        <div className="flex gap-2 text-xs leading-relaxed">
          <span className="text-[#8cb8f8] font-semibold shrink-0">{promptText}</span>
          <div className="flex-1 relative min-w-0">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCursorPos(e.target.selectionStart ?? e.target.value.length);
              }}
              onKeyDown={handleKeyDown}
              onSelect={(e) =>
                setCursorPos(e.currentTarget.selectionStart ?? input.length)
              }
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              className="absolute inset-0 opacity-0 w-full cursor-text"
              spellCheck={false}
              aria-label="Terminal command input"
            />
            <span className="pointer-events-none text-[#edf2fb] whitespace-pre">
              {input.slice(0, cursorPos)}
            </span>
            <span
              className={`pointer-events-none ${
                isFocused
                  ? "terminal-cursor bg-[#8cb8f8] text-[#091221]"
                  : "bg-[#3a4969] text-[#edf2fb]"
              }`}
            >
              {input[cursorPos] ?? "\u00A0"}
            </span>
            <span className="pointer-events-none text-[#edf2fb] whitespace-pre">
              {input.slice(cursorPos + 1)}
            </span>
          </div>
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
