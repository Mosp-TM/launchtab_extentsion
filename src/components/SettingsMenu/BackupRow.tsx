"use client";

import { useRef, useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslation } from "@/constants/languages";
import { parseShareProfile, type ShareProfileV1 } from "@/lib/shareProfile";
import {
  exportShareProfile,
  importShareProfile,
} from "@/lib/shareProfileStore";
import { useSettingsStore } from "@/store/settingsStore";
import { SettingRow } from "./shared/SettingRow";

function downloadProfile() {
  const json = JSON.stringify(exportShareProfile(), null, 2);
  const url = URL.createObjectURL(
    new Blob([json], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `launchtab-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function BackupRow() {
  const language = useSettingsStore((state) => state.language);
  const { setTheme } = useTheme();
  const t = useTranslation(language);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingProfile, setPendingProfile] = useState<ShareProfileV1 | null>(
    null,
  );

  const readFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const { data } = parseShareProfile(JSON.parse(await file.text()));
      if (data) setPendingProfile(data);
      else toast.error(t("profileImportInvalid"));
    } catch {
      toast.error(t("profileImportInvalid"));
    } finally {
      input.value = "";
    }
  };

  const applyProfile = () => {
    const result = importShareProfile(pendingProfile);
    setPendingProfile(null);
    if (!result.applied) {
      toast.error(t("profileImportInvalid"));
      return;
    }
    if (result.theme) setTheme(result.theme);
    toast.success(t("profileImportSuccess"));
  };

  return (
    <SettingRow label={t("backup")}>
      <div className="flex gap-1">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={readFile}
        />
        <Button variant="ghost" size="sm" onClick={downloadProfile}>
          {t("exportProfile")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
        >
          {t("importProfile")}
        </Button>
      </div>

      <Dialog
        open={pendingProfile !== null}
        onOpenChange={(open) => !open && setPendingProfile(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogTitle>{t("importProfileConfirmTitle")}</DialogTitle>
          <DialogDescription>
            {t("importProfileConfirmDescription")}
          </DialogDescription>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPendingProfile(null)}>
              {t("cancel")}
            </Button>
            <Button onClick={applyProfile}>{t("importProfile")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SettingRow>
  );
}
