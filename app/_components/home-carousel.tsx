import PrismCarousel from "site-prism-carousel"

import { homeCarouselItems } from "./home-carousel-items"

export function HomeCarousel() {
  return (
    <div className="mb-6 h-[clamp(17rem,52vw,40rem)] overflow-hidden rounded-2xl empty:hidden sm:mb-10">
      <PrismCarousel
        items={homeCarouselItems}
        className="min-h-0"
        aspect={1.5}
        size={0.62}
        neighborScale={0.66}
        gap={14}
        radius={18}
        saturation={0.25}
        dim={0.25}
        sweep={0}
        sweepDuration={1.1}
        dispersion={0}
        autoplay
        interval={4}
        loop
        captions
        controls
        draggable
        wheel={false}
        pauseOnHover
        backgroundColor="transparent"
        paused={false}
      />
    </div>
  )
}
