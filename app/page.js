import Hero from "./components/Hero";
import Standings from "./components/Standings";
import Schedule from "./components/Schedule";

export default function Home() {
  return (
    <main>
      <Hero />
      <Standings />
      <Schedule />
    </main>
  );
}