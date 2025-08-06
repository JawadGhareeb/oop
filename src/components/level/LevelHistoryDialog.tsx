"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  UserLevel,
  getPreviousCodeForLevel,
  getAllLevels,
  Level,
  sessionUtils,
} from "@/lib/api/client";
import { HoverButton } from "@/components/ui/hover-button";
import JavaEditor from "@/components/java-editor/JavaEditor";
import { useState, useEffect } from "react";
import Loader from "@/components/ui/loader";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";

interface LevelHistoryDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  userLevels: UserLevel[];
  currentSectionId?: string;
  onLevelSelect?: (levelId: string) => void;
}

export function LevelHistoryDialog({
  isOpen,
  onOpenChange,
  userLevels,
  currentSectionId,
  onLevelSelect,
}: LevelHistoryDialogProps) {
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [previousCode, setPreviousCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [allLevels, setAllLevels] = useState<Level[]>([]);
  const [isLoadingLevels, setIsLoadingLevels] = useState(false);
  const t = useTranslations("level.dialog");
  const locale = useLocale();

  // Get user's highest completed level
  // const userLastLevel =
  //   userLevels.length > 0
  //     ? userLevels.reduce((highest, current) =>
  //         current.levelNumber > highest.levelNumber ? current : highest
  //       )
  //     : null;

  // Fetch all levels for the current section
  useEffect(() => {
    if (isOpen && currentSectionId) {
      const fetchAllLevels = async () => {
        setIsLoadingLevels(true);
        try {
          const response = await getAllLevels(
            { SectionId: currentSectionId },
            locale
          );
          if (response.success && response.data) {
            setAllLevels(response.data.data);
          }
        } catch (error) {
          console.error("Error fetching all levels:", error);
        } finally {
          setIsLoadingLevels(false);
        }
      };

      fetchAllLevels();
    }
  }, [isOpen, currentSectionId, locale]);

  const handleLevelSelect = async (level: Level) => {
    setSelectedLevel(level);
    setIsLoading(true);
    setPreviousCode(null);

    const userId = sessionUtils.getUserId();
    if (userId) {
      try {
        const result = await getPreviousCodeForLevel(level.id, userId);
        if (result.success && result.data) {
          setPreviousCode(result.data);
        } else {
          // If no previous code, show the task description
          setPreviousCode(level.task || "");
        }
      } catch (error) {
        console.error("Error fetching previous code:", error);
        setPreviousCode(level.task || "");
      }
    }
    setIsLoading(false);

    if (onLevelSelect) {
      onLevelSelect(level.id);
    }
  };

  const isLevelCompleted = (level: Level) => {
    return userLevels.some(
      (userLevel) =>
        userLevel.id === level.id ||
        (userLevel.levelNumber === level.levelNumber &&
          userLevel.sectionId === level.sectionId)
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl min-h-[60vh] max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-white">
            {selectedLevel
              ? t("codeForLevel", { levelNumber: selectedLevel.levelNumber })
              : t("previousLevels")}
          </DialogTitle>
        </DialogHeader>
        <div className="mt-4 flex-grow overflow-auto">
          {selectedLevel ? (
            <div className="space-y-4">
              <HoverButton
                onClick={() => setSelectedLevel(null)}
                className="text-sm"
              >
                {t("backToLevels")}
              </HoverButton>
              {isLoading ? (
                <div className="flex justify-center items-center h-[400px]">
                  <Loader />
                </div>
              ) : (
                <JavaEditor
                  title={selectedLevel.name}
                  initialValue={previousCode || ""}
                  readOnly={true}
                  enableSyntaxCheck={false}
                />
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* All Levels in Section */}
              <div>
                <h3 className="text-white font-semibold mb-3">
                  {t("allLevelsInSection")}
                </h3>
                {isLoadingLevels ? (
                  <div className="flex justify-center items-center h-[200px]">
                    <Loader />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {allLevels.map((level) => {
                      const completed = isLevelCompleted(level);
                      return (
                        <div
                          key={level.id}
                          className={`p-4 rounded-lg border ${
                            completed
                              ? "bg-metallic-light/20 border-white/30"
                              : "bg-metallic-light/5 border-white/10 opacity-60"
                          }`}
                        >
                          <div className="grid grid-cols-4 items-center justify-between">
                            <div className="col-span-3">
                              <h4 className="text-white font-medium">
                                Level {level.levelNumber}: {level.name}
                              </h4>
                              <p className="text-sm text-metallic-light/60 mt-1">
                                {level.description}
                              </p>
                              {completed && (
                                <span className="inline-block mt-2 px-2 py-1 bg-green-500/30 text-green-400 text-xs rounded">
                                  {t("completed")}
                                </span>
                              )}
                            </div>
                            <HoverButton
                              onClick={() => handleLevelSelect(level)}
                              className="text-sm  justify-center text-center"
                              disabled={!completed}
                            >
                              {completed ? t("viewCode") : t("notCompleted")}
                            </HoverButton>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
