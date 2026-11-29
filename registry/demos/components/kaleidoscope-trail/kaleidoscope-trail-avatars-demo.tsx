import KaleidoscopeTrail from "@/registry/ui/kaleidoscope-trail"

const trailImages = [
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/1.png",
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/2.png",
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/3.png",
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/4.png",
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/5.png",
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/6.png",
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/7.png",
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/8.png",
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/9.png",
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/10.png",
  "https://assets.satisium.com/ui/demos/components/images/avatars/mono/11.png",
]

export default function KaleidoscopeTrailAvatarsDemo() {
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
      />
    </main>
  )
}
