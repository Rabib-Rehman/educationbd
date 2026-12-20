import {
  FaqSection,
  FeaturedCourses,
  FinalCta,
  FreePlaylists,
  Hero,
  Programs,
  TeachersSection,
  WhyUs,
} from "@/components/home/home-sections";

export default function Home() {
  return (
    <>
      <Hero />
      <Programs />
      <FeaturedCourses />
      <FreePlaylists />
      <TeachersSection />
      <WhyUs />
      <FaqSection />
      <FinalCta />
    </>
  );
}
