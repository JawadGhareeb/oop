"use client";
import Image from "next/image";
import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Loader from "../ui/loader";
import { useLocale, useTranslations } from "next-intl";
import {
  sessionUtils,
  getUserLastLevels,
  UserLevel,
  Level,
} from "@/lib/api/client";
import { useGameStore } from "@/lib/store";

function Map() {
  const t = useTranslations("map");
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userLevels, setUserLevels] = useState<UserLevel[]>([]);
  const [isLoadingUserLevels, setIsLoadingUserLevels] = useState(false);
  const [userLastLevel, setUserLastLevel] = useState<Level | null>(null);
  const locale = useLocale();

  // Zustand store
  const { sections, setUserLevels: setStoreUserLevels } = useGameStore();

  const fetchUserLevels = useCallback(async () => {
    try {
      setIsLoadingUserLevels(true);
      const userId = sessionUtils.getUserId();

      if (userId && sessionUtils.isAuthenticated()) {
        const response = await getUserLastLevels(userId, locale);
        if (response.success && response.data) {
          setUserLevels(response.data);
          setStoreUserLevels(response.data);
        }
      }
    } catch (error) {
      console.error("Error fetching user levels:", error);
    } finally {
      setIsLoadingUserLevels(false);
    }
  }, [setStoreUserLevels]);

  // Find user's last level
  const findUserLastLevel = useCallback(
    (
      userLevels: UserLevel[],
      allLevels: Level[],
      sectionsData: {
        sectionId: string;
        sectionNumber: number;
        levels: Level[];
      }[]
    ): Level | null => {
      if (userLevels.length === 0) return null;

      // Find the highest level number among user's completed levels
      const highestUserLevel = userLevels.reduce((highest, current) => {
        return current.levelNumber > highest.levelNumber ? current : highest;
      });

      // Find the next level after the highest completed level
      const nextLevel = allLevels.find(
        (level) =>
          level.sectionId === highestUserLevel.sectionId &&
          level.levelNumber === highestUserLevel.levelNumber + 1
      );

      // If there's a next level in the same section, return it
      if (nextLevel) return nextLevel;

      // If no next level in same section, find the first level of the next section
      const currentSection = sectionsData.find(
        (s) => s.sectionId === highestUserLevel.sectionId
      );
      if (currentSection) {
        const nextSection = sectionsData.find(
          (s) => s.sectionNumber === currentSection.sectionNumber + 1
        );
        if (nextSection) {
          const firstLevelOfNextSection = allLevels.find(
            (level) =>
              level.sectionId === nextSection.sectionId &&
              level.levelNumber === 1
          );
          if (firstLevelOfNextSection) return firstLevelOfNextSection;
        }
      }

      // If no next level found, return the highest completed level
      const lastCompletedLevel = allLevels.find(
        (level) => level.id === highestUserLevel.id
      );
      return lastCompletedLevel || null;
    },
    []
  );

  useEffect(() => {
    fetchUserLevels();
  }, [fetchUserLevels]);

  // Find user's last level when sections and user levels are available
  useEffect(() => {
    if (sections.length > 0 && userLevels.length > 0) {
      // Find user's last level
      const lastLevel = findUserLastLevel(
        userLevels,
        sections.flatMap((section) => section.levels),
        sections
      );
      setUserLastLevel(lastLevel);
    }
  }, [sections, userLevels, findUserLastLevel]);

  const handleLevelClick = (sectionId: string, targetLevelId?: string) => {
    // Check if user is authenticated
    if (!sessionUtils.isAuthenticated()) {
      // If not authenticated, redirect to login page
      router.push("/sign-in");
      return;
    }

    // If authenticated, proceed with level selection
    setSelectedLevel(parseInt(sectionId));
    setIsLoading(true);

    // Determine which level to navigate to
    let levelToNavigate = targetLevelId;

    if (!levelToNavigate) {
      // If no specific level provided, find the appropriate level for this section
      const section = sections.find((s) => s.sectionId === sectionId);
      if (section) {
        // Check if user has completed this section
        const hasCompletedSection = userLevels.some(
          (level) => level.sectionId === sectionId
        );

        if (hasCompletedSection) {
          // Find the next level in this section
          const lastUserLevelInSection = userLevels
            .filter((level) => level.sectionId === sectionId)
            .reduce((highest, current) =>
              current.levelNumber > highest.levelNumber ? current : highest
            );

          const nextLevel = section.levels.find(
            (level) =>
              level.levelNumber === lastUserLevelInSection.levelNumber + 1
          );

          levelToNavigate = nextLevel?.id || section.levels[0]?.id;
        } else {
          // Start from the first level of this section
          levelToNavigate = section.levels[0]?.id;
        }
      }
    }

    // Fallback to section ID if no level found
    if (!levelToNavigate) {
      levelToNavigate = sectionId;
    }

    setTimeout(() => {
      router.push(`/${sectionId}/${levelToNavigate}`);
    }, 1500);
  };

  // Generate map levels from sections data
  const mapLevels = sections.map((section) => ({
    id: section.sectionId, // Use UUID for URL navigation
    sectionNumber: section.sectionNumber, // Keep sectionNumber for display
    image: `/assets/images/map-${section.sectionNumber}.png`,
    description: `Section ${section.sectionNumber}`, // Use section number as description
    levels: section.levels,
  }));

  if (isLoadingUserLevels || sections.length === 0) {
    return (
      <div className="relative w-full h-full md:min-h-[60vh] min-h-[40vh] flex items-center justify-center">
        <Loader />
        {sections.length === 0 && (
          <div className="text-white text-sm mt-4">Loading sections...</div>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full md:min-h-[60vh] min-h-[40vh]">
      <AnimatePresence>{isLoading && <Loader />}</AnimatePresence>
      <motion.div
        className="relative w-full max-w-[1250px] mx-auto h-full flex justify-center"
        animate={
          selectedLevel
            ? {
                scale: [1, 2, 2.2],
                transition: {
                  duration: 1,
                  times: [0, 0.8, 1],
                  ease: "linear",
                },
              }
            : {}
        }
      >
        <Image
          src="/assets/images/map-main.png"
          alt="Map background"
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1250px"
          className="z-10 w-full mx-auto"
        />
        {mapLevels.map((e, index) => {
          // Check if user has completed this section
          const hasCompletedSection = userLevels.some(
            (level) => level.sectionId === e.id
          );

          // Get levels for this section
          const sectionLevels = e.levels;

          // Determine section status and styling
          let sectionStatus = "locked"; // default: gray/locked
          let overlayClass = "bg-gray-600/50"; // default gray overlay
          let isClickable = false;

          // Check if this is the user's current section (where their last level is)
          const isUserCurrentSection =
            userLastLevel && userLastLevel.sectionId === e.id;

          // Check if user has completed ALL levels in a section
          const hasCompletedAllLevelsInSection = (sectionId: string) => {
            const section = sections.find((s) => s.sectionId === sectionId);
            if (!section) return false;

            const sectionLevels = section.levels;
            const userLevelsInSection = userLevels.filter(
              (level) => level.sectionId === sectionId
            );

            // User has completed all levels if they have completed as many levels as the section has
            const isCompleted =
              userLevelsInSection.length >= sectionLevels.length;

            return isCompleted;
          };

          // Check if user has completed ALL levels in the previous section
          const previousSection = sections.find(
            (s) => s.sectionNumber === e.sectionNumber - 1
          );
          const canAccessThisSection =
            index === 0 || // First section is always available
            (previousSection &&
              hasCompletedAllLevelsInSection(previousSection.sectionId)) || // Can access if previous section is fully completed
            hasCompletedSection || // Can access if user has any progress in this section
            isUserCurrentSection; // Can access if this is the user's current section

          if (hasCompletedSection || isUserCurrentSection) {
            sectionStatus = "completed";
            overlayClass = "bg-green-500/30"; // green overlay for completed
            isClickable = true;
          } else if (canAccessThisSection) {
            sectionStatus = "current";
            overlayClass = "bg-blue-500/30"; // blue overlay for current
            isClickable = true;
          }

          // If this is the user's current section, highlight it differently
          if (isUserCurrentSection) {
            sectionStatus = "current";
            overlayClass = "bg-yellow-500/30"; // yellow overlay for current user level
          }

          return (
            <div
              key={e.id}
              style={{ left: `${(index + (index > 1 ? 1 : 0.3)) * 20}%` }}
              className={`group absolute top-[-8%] left-0 w-[14%] h-[70%] ${
                isClickable ? "cursor-pointer" : "cursor-not-allowed opacity-50"
              }`}
              onClick={
                isClickable
                  ? () => {
                      // If this is the user's current section, navigate to their last level
                      if (isUserCurrentSection && userLastLevel) {
                        handleLevelClick(e.id, userLastLevel.id);
                      } else {
                        handleLevelClick(e.id);
                      }
                    }
                  : undefined
              }
            >
              <Image
                src={e.image}
                alt="Map background"
                fill
                sizes="(max-width: 768px) 14vw, 14vw"
                className="!w-full mx-auto group-hover:-translate-y-8 transition-all duration-300"
              />

              {/* Status overlay */}
              <div
                className={`absolute top-0 w-full h-[100%] z-20 ${overlayClass} transition-all`}
              />

              {/* Status indicator */}
              <div
                className={`absolute -top-2 -right-2 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center z-30 ${
                  sectionStatus === "completed"
                    ? "bg-green-500"
                    : sectionStatus === "current"
                    ? "bg-blue-500"
                    : "bg-gray-500"
                }`}
              >
                <span className="text-white text-xs font-bold">
                  {sectionStatus === "completed"
                    ? t("status.completed")
                    : sectionStatus === "current"
                    ? t("status.current")
                    : t("status.locked")}
                </span>
              </div>

              {/* Level count indicator */}
              {sectionLevels.length > 0 && (
                <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center z-30">
                  <span className="text-white text-xs font-bold">
                    {sectionLevels.length} {t("levelCount")}
                  </span>
                </div>
              )}

              {/* Current user level indicator */}
              {isUserCurrentSection && userLastLevel && (
                <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-yellow-500 rounded-full border-2 border-white flex items-center justify-center z-30">
                  <span className="text-white text-xs font-bold">
                    {t("currentLevel")} {userLastLevel.levelNumber}
                  </span>
                </div>
              )}

              {/* Section name tooltip */}
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-40 whitespace-nowrap">
                {e.description.split(" ").slice(0, 3).join(" ")}...
              </div>
            </div>
          );
        })}
      </motion.div>
      <motion.div
        className="fixed inset-0 pointer-events-none z-50"
        initial={{ opacity: 0 }}
        animate={
          selectedLevel
            ? {
                opacity: [0, 0.5, 0.8],
                background: [
                  "radial-gradient(circle at center, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 100%)",
                  "radial-gradient(circle at center, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 100%)",
                  "radial-gradient(circle at center, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 100%)",
                ],
                transition: {
                  duration: 1,
                  times: [0, 0.8, 1],
                  ease: "linear",
                },
              }
            : { opacity: 0 }
        }
      />
    </div>
  );
}

export default Map;
