/** The "Journey" page: for now only the orbit scene, its cards still carry the template's text. */

import { OrbitScene } from "@/components/ui/orbit-scene";

export default function JourneyPage() {
  return (
    <section aria-labelledby="journey-title" className="font-sans">
      <h1 id="journey-title" className="sr-only">Journey</h1>
      {/* Fills the screen behind the menu; the scene paints its own background */}
      <div className="absolute inset-x-0 top-0 -z-10 bg-[#f5f8fc]">
        <OrbitScene className="h-svh min-h-[480px]" />
      </div>
    </section>
  );
}
