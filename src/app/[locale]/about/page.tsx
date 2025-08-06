"use client";
import React from "react";
import { motion } from "framer-motion";
import * as lucideReact from "lucide-react";
import { useRobotMessage } from "@/app/[locale]/hooks/useRobotToast";
import { useTranslations } from "next-intl";

function Page() {
  const { showRobotPersistent, closeRobotMessage, showRobotSuccess } =
    useRobotMessage();
  const t = useTranslations("about");

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  const features = [
    {
      icon: <lucideReact.Gamepad2 className="w-8 h-8" />,
      title: t("features.gamingExcellence.title"),
      description: t("features.gamingExcellence.description"),
    },
    {
      icon: <lucideReact.Users className="w-8 h-8" />,
      title: t("features.communityDriven.title"),
      description: t("features.communityDriven.description"),
    },
    {
      icon: <lucideReact.Shield className="w-8 h-8" />,
      title: t("features.securePlatform.title"),
      description: t("features.securePlatform.description"),
    },
    {
      icon: <lucideReact.Trophy className="w-8 h-8" />,
      title: t("features.achievementSystem.title"),
      description: t("features.achievementSystem.description"),
    },
  ];

  const stats = [
    { number: "1M+", label: t("stats.activePlayers") },
    { number: "50+", label: t("stats.gameTitles") },
    { number: "24/7", label: t("stats.support") },
    { number: "99.9%", label: t("stats.uptime") },
  ];

  const values = [
    {
      icon: <lucideReact.Heart className="w-8 h-8" />,
      title: t("values.passion.title"),
      description: t("values.passion.description"),
    },
    {
      icon: <lucideReact.Lightbulb className="w-8 h-8" />,
      title: t("values.innovation.title"),
      description: t("values.innovation.description"),
    },
    {
      icon: <lucideReact.Handshake className="w-8 h-8" />,
      title: t("values.integrity.title"),
      description: t("values.integrity.description"),
    },
  ];

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <h2 className="text-3xl font-bold mb-8 relative text-center">
      <span className="relative inline-block text-white">{children}</span>
    </h2>
  );

  return (
    <div className="min-h-[100dvh] w-full py-36 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="space-y-24"
        >
          {/* Hero Section */}
          <div className="space-y-10">
            <motion.div variants={itemVariants} className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6 relative group">
                <span className="relative inline-block text-white">
                  {t("title")}
                </span>
              </h1>
              <p className="text-white/80 max-w-2xl mx-auto text-lg relative">
                {t("description")}
              </p>
            </motion.div>

            {/* Stats Section */}
            <motion.div variants={itemVariants}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {stats.map((stat, index) => (
                  <motion.div
                    key={index}
                    variants={itemVariants}
                    className="text-center p-6 rounded-2xl bg-metallic-light/5 backdrop-blur-lg border border-white/10"
                  >
                    <div className="text-3xl font-bold text-metallic-accent mb-2">
                      {stat.number}
                    </div>
                    <div className="text-white/60 text-sm">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Features Grid */}
          <motion.div variants={itemVariants}>
            <SectionTitle>{t("features.title")}</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="p-6 rounded-2xl bg-metallic-light/5 backdrop-blur-lg border border-white/10 hover:border-metallic-accent/30 transition-all duration-300"
                >
                  <div className="text-metallic-accent mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-white/60">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Values Section */}
          <motion.div variants={itemVariants}>
            <SectionTitle>{t("values.title")}</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {values.map((value, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="p-6 rounded-2xl bg-metallic-light/5 backdrop-blur-lg border border-white/10"
                >
                  <div className="text-metallic-accent mb-4">{value.icon}</div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {value.title}
                  </h3>
                  <p className="text-white/60">{value.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Mission Statement */}
          <motion.div variants={itemVariants}>
            <SectionTitle>{t("mission.title")}</SectionTitle>
            <div className="px-8 py-12 rounded-2xl bg-metallic-light/5 backdrop-blur-lg border border-white/10">
              <div className="max-w-3xl mx-auto space-y-8">
                <p className="text-white/80 leading-relaxed text-center text-lg">
                  {t("mission.description")}
                </p>

                <div className="grid md:grid-cols-2 gap-8 mt-8">
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                      <lucideReact.Target className="w-5 h-5 text-metallic-accent" />
                      {t("mission.vision.title")}
                    </h3>
                    <p className="text-white/60">
                      {t("mission.vision.description")}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                      <lucideReact.Star className="w-5 h-5 text-metallic-accent" />
                      {t("mission.promise.title")}
                    </h3>
                    <p className="text-white/60">
                      {t("mission.promise.description")}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                      <lucideReact.Users className="w-5 h-5 text-metallic-accent" />
                      {t("mission.communityFocus.title")}
                    </h3>
                    <p className="text-white/60">
                      {t("mission.communityFocus.description")}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                      <lucideReact.Rocket className="w-5 h-5 text-metallic-accent" />
                      {t("mission.innovation.title")}
                    </h3>
                    <p className="text-white/60">
                      {t("mission.innovation.description")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Demo Section for Persistent Robot Toast */}
          <motion.div variants={itemVariants}>
            <div className="text-center space-y-6">
              <h3 className="text-2xl font-semibold text-white">
                {t("demo.title")}
              </h3>
              <p className="text-white/60 max-w-2xl mx-auto">
                {t("demo.description")}
              </p>

              <div className="flex flex-wrap justify-center gap-4">
                <button
                  onClick={() =>
                    showRobotPersistent(
                      "🤖 Hi! I'm a persistent robot message. I'll stay here until you close me manually. Click the X button or use the close function to dismiss me.",
                      { showStartButton: false }
                    )
                  }
                  className="px-6 py-3 bg-metallic-accent text-metallic-dark rounded-lg hover:bg-metallic-accent/80 transition font-medium"
                >
                  {t("demo.showMessage")}
                </button>

                <button
                  onClick={() => closeRobotMessage()}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                >
                  {t("demo.closeMessage")}
                </button>

                <button
                  onClick={() =>
                    showRobotSuccess("This is a regular auto-hide message!")
                  }
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                >
                  {t("demo.autoHideMessage")}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export default Page;
