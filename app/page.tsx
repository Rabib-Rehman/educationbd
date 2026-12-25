import {
  FaqSection,
  FeaturedCourses,
  Hero,
  Programs,
  WhyUs,
} from "@/components/home/home-sections";

export default function Home() {
  return (
    <>
      <Hero />
      <Programs />
      <FeaturedCourses />
      <WhyUs />
      <FaqSection />
    </>
  );
}
