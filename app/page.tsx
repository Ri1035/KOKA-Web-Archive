import Hero from "@/components/Hero";
import Story from "@/components/Story";
import Series from "@/components/Series";
import MemberDetail from "@/components/MemberDetail";
import FamilyShowcase from "@/components/FamilyShowcase";
import Stats from "@/components/Stats";
import MascotGame from "@/components/MascotGame";

export default function Home() {
  return (
    <>
      <Hero />
      <Story />
      <Series />
      <MemberDetail />
      <FamilyShowcase />
      <Stats />
      <MascotGame />
    </>
  );
}
