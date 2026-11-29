import KaleidoscopeTrail from "@/registry/ui/kaleidoscope-trail"

const trailImages = [
  "https://assets.satisium.com/ui/demos/components/images/stock/14.webp",
  "https://assets.satisium.com/ui/demos/components/images/stock/17.webp",
  "https://assets.satisium.com/ui/demos/components/images/stock/18.webp",
  "https://assets.satisium.com/ui/demos/components/images/stock/19.webp",
  "https://assets.satisium.com/ui/demos/components/images/stock/20.webp",
  "https://assets.satisium.com/ui/demos/components/images/stock/21.webp",
  "https://assets.satisium.com/ui/demos/components/images/stock/22.webp",
  "https://assets.satisium.com/ui/demos/components/images/stock/23.webp",
  "https://assets.satisium.com/ui/demos/components/images/stock/24.webp",
  "https://assets.satisium.com/ui/demos/components/images/stock/25.webp",
  "https://assets.satisium.com/ui/demos/components/images/stock/26.webp",
]

export default function KaleidoscopeTrailImagesDemo() {
  return (
    <main className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-background">
      <div className="pointer-events-none flex flex-col items-center gap-8 select-none">
        <h1 className="text-[10vw] font-bold tracking-tighter text-muted md:text-[8vw]">
          Symmetry.
        </h1>
      </div>

      <KaleidoscopeTrail
        imageUrls={trailImages}
        distance={60}
        itemSize={110}
        maxGroups={5}
        mirrors={8} // Creates an octagon of clones
        duration={2400}
        itemClassName="border-[4px] border-white/95 shadow-2xl"
      />
    </main>
  )
}
