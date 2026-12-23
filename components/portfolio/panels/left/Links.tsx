"use client";

import { useState } from "react";
import { PanelHeader, CollapsibleContent } from "../../layout/PanelHeader";
import { FaGithub, FaLinkedinIn, FaXTwitter, FaTiktok, FaInstagram } from "react-icons/fa6";
import type { IconType } from "react-icons";

const links: { label: string; icon: IconType; url: string; variant?: "steel" }[] = [
  { label: "GitHub", icon: FaGithub, url: "https://github.com/suka712", variant: "steel" },
  { label: "LinkedIn", icon: FaLinkedinIn, url: "https://linkedin.com/in/khiem712" },
  { label: "X", icon: FaXTwitter, url: "https://x.com/sukasvn" },
  { label: "TikTok", icon: FaTiktok, url: "https://tiktok.com/@secondkhiem" },
  { label: "Instagram", icon: FaInstagram, url: "https://instagram.com/secondkhiem" },
];

export const Links = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="px-4 py-3 flex flex-col">
      <PanelHeader
        title="Links"
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
      />
      <CollapsibleContent collapsed={collapsed}>
        {/* Macropad keycap row */}
        <div className="grid grid-cols-5 gap-2.5 mt-3 pb-1.5 pr-1">
          {links.map(({ label, icon: Icon, url, variant }) => (
            <a
              key={label}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title={label}
              aria-label={label}
              className={`${
                variant === "steel" ? "keycap-steel" : "keycap"
              } h-9 flex items-center justify-center`}
            >
              <Icon className="size-4" />
            </a>
          ))}
        </div>
      </CollapsibleContent>
    </div>
  );
};
