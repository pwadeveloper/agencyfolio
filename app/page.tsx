import { Connect } from "@/components/connect";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { Nav } from "@/components/nav";
import { Works } from "@/components/works";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Works />
        <Connect />
      </main>
      <Footer />
    </>
  );
}
