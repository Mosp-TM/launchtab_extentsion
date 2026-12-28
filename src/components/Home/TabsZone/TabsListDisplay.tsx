"use client";

import { useRef } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Delete02Icon,
  Edit02Icon,
  KeyboardIcon,
} from "@hugeicons/core-free-icons";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { useTabsStore, Tab } from "@/store/tabsStore";
import { useTabClickHistoryStore } from "@/store/tabClickHistoryStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useTranslation } from "@/constants/languages";
import { cn } from "@/lib/utils";
import { AddTabDialog } from "./AddTabDialog";
import { EditTabDialog } from "./EditTabDialog";
import { ShortcutDialog } from "./ShortcutDialog";
import { ShortcutIcon } from "./ShortcutIcon";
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
          className={cn("transition-opacity", isDragging && "opacity-50")}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={tab.url}
                target={tab.openInNewWindow ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label={`Open ${tab.title || hostname || "shortcut"}`}
                onClick={handleShortcutClick}
                className="group block w-full outline-none"
              >
                <div className="mx-auto size-15 overflow-hidden rounded-2xl shadow-lg shadow-black/25 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-white group-active:scale-95">
                  <ShortcutIcon
                    key={hostname}
                    hostname={hostname}
                    title={tab.title}
                  />
                </div>
                <p className="mt-2 truncate text-center text-xs text-white/90 [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">
                  {tab.title || hostname}
                </p>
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
        <div className="shortcut-card-grid flex w-full flex-wrap justify-center gap-x-2 gap-y-5 p-1">
          {sortedTabs.map((tab: Tab, index) => (
            <div key={tab.id} className="w-20 shrink-0">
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
          <div className="flex w-20 shrink-0 justify-center">
            <AddTabDialog />
          </div>
        </div>
      </DndProvider>
    </TooltipProvider>
  );
};
