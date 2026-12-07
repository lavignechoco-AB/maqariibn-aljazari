import { createFileRoute } from "@tanstack/react-router";
import useIdentity from "@/hooks/useIdentity";
import HeroSection from "@/components/site/HeroSection";
import VisionMissionSection from "@/components/site/VisionMissionSection";
import GoalsSection from "@/components/site/GoalsSection";
import ProgramsSection from "@/components/site/ProgramsSection";
import AchievementsSection from "@/components/site/AchievementsSection";
import LatestAnnouncements from "@/components/site/LatestAnnouncements";

export const Route = createFileRoute("/_site/")({
  head: () => ({ meta: [{ title: "المقارئ الإلكترونية بمعهد الإمام ابن الجزري للإقراء والإجازة بالسند" }] }),
  component: Home,
});

function Home() {
  const { identity, programs } = useIdentity();
  return (
    <>
      <HeroSection identity={identity} />
      <VisionMissionSection identity={identity} />
      <GoalsSection identity={identity} />
      <LatestAnnouncements />
      <ProgramsSection programs={programs} />
      <AchievementsSection identity={identity} />
    </>
  );
}