"use client";

import { useRef } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Delete02Icon,
  Edit02Icon,
  KeyboardIcon,
} from "@hugeicons/core-free-icons";
import { faviconUrl } from "@/lib/favicon";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { useTabsStore, Tab } from "@/store/tabsStore";
import { useTabClickHistoryStore } from "@/store/tabClickHistoryStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useTranslation } from "@/constants/languages";
import { AddTabDialog } from "./AddTabDialog";
import { EditTabDialog } from "./EditTabDialog";
import { ShortcutDialog } from "./ShortcutDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DeleteConfirmDialog } from "@/components/ui/DeleteConfirmDialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

const getHostname = (rawUrl: string) => {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
};

const getFaviconUrl = (rawUrl: string) => {
  try {
    const parsed = new URL(rawUrl);
    return faviconUrl(parsed.origin);
  } catch {
    return undefined;
  }
};

const getFallbackChar = (title: string) => {
  if (!title) {
    return "?";
  }
  return title.trim().charAt(0).toUpperCase();
};

type DragItem = {
  id: string;
  index: number;
};

const DRAG_TYPE = "shortcut-card";

interface SortableShortcutCardProps {
  tab: Tab;
  index: number;
  moveTab: (fromIndex: number, toIndex: number) => void;
  removeTab: (id: string) => void;
  incrementVisitCount: (id: string) => void;
  autoOrderTabs: boolean;
}

const SortableShortcutCard = ({
  tab,
  index,
  moveTab,
  removeTab,
  incrementVisitCount,
  autoOrderTabs,
}: SortableShortcutCardProps) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const language = useSettingsStore((state) => state.language);
  const addTabClickHistoryEntry = useTabClickHistoryStore(
    (state) => state.addTabClickHistoryEntry,
  );
  const t = useTranslation(language);

  const [, drop] = useDrop<DragItem>({
    accept: DRAG_TYPE,
    hover: (item) => {
      if (!ref.current || autoOrderTabs) {
        return;
      }

      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      moveTab(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: DRAG_TYPE,
    item: () => ({
      id: tab.id,
      index,
    }),
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
    canDrag: !autoOrderTabs,
  });

  if (!autoOrderTabs) {
    drag(drop(ref));
  } else {
    drop(ref);
  }

  const hostname = getHostname(tab.url);
  const favicon = getFaviconUrl(tab.url);

  const handleShortcutClick = () => {
    addTabClickHistoryEntry({
      id: tab.id,
      title: tab.title,
      url: tab.url,
    });
    incrementVisitCount(tab.id);
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          ref={ref}
          className="flex flex-col items-center gap-1"
          style={{
            opacity: isDragging ? 0.5 : 1,
            cursor: autoOrderTabs
              ? "default"
              : isDragging
                ? "grabbing"
                : "grab",
            width: "var(--card-size-dynamic, 4.5rem)",
          }}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={tab.url}
                target={tab.openInNewWindow ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label={`Open ${tab.title || hostname || "shortcut"}`}
                onClick={handleShortcutClick}
                className="block"
                style={{ textDecoration: "none" }}
              >
                <div
                  className="relative flex items-center justify-center overflow-hidden bg-white/12 ring-1 ring-white/10 transition-[transform,background-color] duration-150 hover:scale-105 hover:bg-white/20 active:scale-95"
                  style={{
                    width: "var(--card-size-dynamic, 4.5rem)",
                    height: "var(--card-size-dynamic, 4.5rem)",
                    borderRadius: "var(--card-radius-dynamic, 0.625rem)",
                    backdropFilter: "blur(14px) saturate(1.2)",
                    WebkitBackdropFilter: "blur(14px) saturate(1.2)",
                  }}
                >
                  <Avatar
                    className="overflow-visible border-0 bg-transparent"
                    style={{
                      width: "calc(var(--card-size-dynamic, 4.5rem) * 0.68)",
                      height: "calc(var(--card-size-dynamic, 4.5rem) * 0.68)",
                      borderRadius:
                        "calc(var(--card-size-dynamic, 4.5rem) * 0.06)",
                    }}
                  >
                    {favicon ? (
                      <AvatarImage
                        src={favicon}
                        alt={hostname}
                        className="object-contain"
                        style={{
                          borderRadius:
                            "calc(var(--card-size-dynamic, 4.5rem) * 0.06)",
                        }}
                      />
                    ) : null}
                    <AvatarFallback
                      style={{
                        backgroundColor: "transparent",
                        fontSize:
                          "max(0.55rem, calc(var(--card-size-dynamic, 4.5rem) * 0.28))",
                        fontWeight: 600,
                        borderRadius:
                          "calc(var(--card-size-dynamic, 4.5rem) * 0.06)",
                      }}
                      className="text-foreground"
                    >
                      {getFallbackChar(tab.title || hostname)}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </a>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs space-y-1 text-left">
              <p className="text-sm font-medium text-foreground">{tab.title}</p>
              <p className="text-xs text-muted-foreground">{tab.url}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </ContextMenuTrigger>

      <ContextMenuContent className="w-64 p-1.5 bg-background/95 backdrop-blur-xl border-border/40 shadow-2xl">
        <EditTabDialog tab={tab}>
          <ContextMenuItem
            className="gap-2.5 font-bold text-xs rounded-lg"
            onSelect={(e) => e.preventDefault()}
          >
            <HugeiconsIcon
              icon={Edit02Icon}
              size={14}
              strokeWidth={2}
              className="text-primary"
            />
            {t("edit")}
          </ContextMenuItem>
        </EditTabDialog>
        <ShortcutDialog tab={tab}>
          <ContextMenuItem
            className="gap-2.5 font-bold text-xs rounded-lg"
            onSelect={(e) => e.preventDefault()}
          >
            <HugeiconsIcon
              icon={KeyboardIcon}
              size={14}
              strokeWidth={2}
              className="text-primary"
            />
            {t("keyboardShortcut")}
          </ContextMenuItem>
        </ShortcutDialog>
        <DeleteConfirmDialog
          title={t("deleteShortcut") + "?"}
          description={
            t("deleteShortcutDesc") ||
            `Permanently remove "${tab.title || hostname}"?`
          }
          onConfirm={() => removeTab(tab.id)}
        >
          <ContextMenuItem
            className="gap-2.5 font-bold text-xs rounded-lg text-destructive focus:text-destructive"
            onSelect={(e) => e.preventDefault()}
          >
            <HugeiconsIcon icon={Delete02Icon} size={14} strokeWidth={2} />
            {t("deleteShortcut")}
          </ContextMenuItem>
        </DeleteConfirmDialog>
      </ContextMenuContent>
    </ContextMenu>
  );
};

export const TabsList = () => {
  const tabs = useTabsStore((state) => state.tabs);
  const removeTab = useTabsStore((state) => state.removeTab);
  const moveTab = useTabsStore((state) => state.moveTab);
  const incrementVisitCount = useTabsStore(
    (state) => state.incrementVisitCount,
  );
  const autoOrderTabs = useSettingsStore((state) => state.autoOrderTabs);

  if (tabs.length === 0) {
    return (
      <div className="flex w-full justify-center">
        <AddTabDialog />
      </div>
    );
  }

  const sortedTabs = autoOrderTabs
    ? [...tabs].sort((a, b) => b.visitCount - a.visitCount)
    : tabs;

  return (
    <TooltipProvider delayDuration={600}>
      <DndProvider backend={HTML5Backend}>
        <div
          className="shortcut-card-grid flex w-full flex-wrap justify-center gap-4 p-1"
          style={
            {
              "--base-card-size": "3.25rem",
              "--base-card-radius": "0.875rem",
            } as React.CSSProperties
          }
        >
          {sortedTabs.map((tab: Tab, index) => (
            <div
              key={tab.id}
              className="shrink-0"
              style={{ width: "var(--card-size-dynamic, 3.25rem)" }}
            >
              <SortableShortcutCard
                tab={tab}
                index={index}
                moveTab={moveTab}
                removeTab={removeTab}
                incrementVisitCount={incrementVisitCount}
                autoOrderTabs={autoOrderTabs}
              />
            </div>
          ))}
          <div className="flex shrink-0 items-center">
            <AddTabDialog />
          </div>
        </div>
      </DndProvider>
    </TooltipProvider>
  );
};
