import Nav from "@/components/Nav";
import Hero from "@/components/sections/Hero";
import Countdown from "@/components/sections/Countdown";
import Note from "@/components/sections/Note";
import Program from "@/components/sections/Program";
import Venue from "@/components/sections/Venue";
import DressDetails from "@/components/sections/DressDetails";
import Gallery from "@/components/sections/Gallery";
import Rsvp from "@/components/sections/Rsvp";
import Footer from "@/components/Footer";
import MusicToggle from "@/components/MusicToggle";

/**
 * The invitation — editorial composition in spec order:
 * Nav (sticky, post-hero) → Hero → Countdown → Note → Program (dark)
 * → Venue → Dress&Details → Gallery → RSVP, plus Footer and the
 * floating music toggle.
 */
export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Countdown />
        <Note />
        <Program />
        <Venue />
        <DressDetails />
        <Gallery />
        <Rsvp />
      </main>
      <Footer />
      <MusicToggle />
    </>
  );
}
