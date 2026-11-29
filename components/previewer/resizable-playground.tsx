"use client"

import { ChevronDoubleCloseIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { motion } from "motion/react"
import { useCallback, useEffect, useRef, useState } from "react"
import { DemoData } from "./component-preview"
import { PreviewErrorBoundary } from "./preview-error-boundary"
import { cn } from "@/lib/utils"
// ✨ IMPORT SHADCN SCROLL AREA
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

export type ViewportMode = "desktop" | "tablet" | "mobile" | "custom"

interface PlaygroundProps {
  demos: DemoData[]
  activeDemoIndex: number
  previewWidth: number | string
  setPreviewWidth: (w: number | string) => void
  setViewportMode: (mode: ViewportMode) => void
  reloadKey: number
}

export function ResizablePlayground({
  demos,
  activeDemoIndex,
  previewWidth,
  setPreviewWidth,
  setViewportMode,
  reloadKey,
}: PlaygroundProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault()
    setIsDragging(true)
    document.body.style.cursor = "col-resize"
  }, [])

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging || !containerRef.current) return
      const containerRect = containerRef.current.getBoundingClientRect()
      const newWidth = Math.max(320, e.clientX - containerRect.left)
      setPreviewWidth(newWidth)
      setViewportMode("custom")
    }
    const handlePointerUp = () => {
      setIsDragging(false)
      document.body.style.cursor = "default"
    }
    if (isDragging) {
      window.addEventListener("pointermove", handlePointerMove)
      window.addEventListener("pointerup", handlePointerUp)
    }
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
    }
  }, [isDragging, setPreviewWidth, setViewportMode])

  const activeDemo = demos[activeDemoIndex]
  const isIframe = activeDemo?.renderMode === "iframe"

  return (
    <div
      className="pointer-events-none absolute inset-0 flex"
      ref={containerRef}
    >
      <motion.div
        initial={false}
        animate={{ width: previewWidth }}
        transition={{
          type: "spring",
          bounce: 0,
          duration: isDragging ? 0 : 0.4,
        }}
        className="pointer-events-auto relative flex h-full max-w-full flex-row overflow-hidden rounded-2xl bg-muted drop-shadow-2xl"
      >
        {/* 
          SCROLL AREA INTEGRATION:
          We wrap ONLY the direct render mode in the ScrollArea. 
          Iframes must be excluded because combining Radix Viewports with Iframes creates chaotic scroll-jacking.
        */}
        {isIframe ? (
          <div
            key="iframe-wrapper"
            className={cn(
              "flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-2xl p-0",
              isDragging && "pointer-events-none select-none"
            )}
          >
            {activeDemo.embedUrl && (
              <iframe
                id={`satis-iframe-${activeDemo.key}`}
                src={activeDemo.embedUrl}
                title={activeDemo.name}
                loading="lazy"
                className={cn(
                  "h-full w-full border-none bg-transparent",
                  isDragging && "pointer-events-none select-none",
                  "group-data-[sidebar-open=true]/spatial:pointer-events-none"
                )}
              />
            )}
          </div>
        ) : (
          <ScrollArea
            key={reloadKey}
            className={cn(
              "flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-muted",
              isDragging && "pointer-events-none select-none"
            )}
          >
            {/* 
              THE GRID TRICK INSIDE THE SCROLL AREA:
              Shadcn ScrollArea DOES NOT fix the negative-space clipping bug on its own.
              We still MUST use the grid trick inside the viewport to allow `h-[300vh]` items to scale safely!
              
              ✨ FIX: Removed `p-8 pb-20` so everything is 100% fullscreen by default!
            */}
            <div className="grid min-h-full min-w-full grid-cols-1 grid-rows-[minmax(100%,max-content)]">
              <div className="flex h-full w-full flex-col items-center justify-center">
                <PreviewErrorBoundary resetKey={activeDemo?.key}>
                  {activeDemo?.component}
                </PreviewErrorBoundary>
              </div>
            </div>
            {/* Force a beautiful, minimal vertical scrollbar overlay */}
            <ScrollBar orientation="vertical" />
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        )}

        <div
          onPointerDown={handlePointerDown}
          className="group relative z-50 flex h-full w-4 shrink-0 cursor-col-resize items-center justify-center"
        >
          <div
            className={`flex h-[40%] w-1.5 items-center justify-center rounded-full shadow-sm transition-colors ${
              isDragging
                ? "bg-foreground"
                : "bg-foreground/20 group-hover:bg-foreground/50"
            }`}
          >
            <HugeiconsIcon
              icon={ChevronDoubleCloseIcon}
              className="size-3.5 text-background opacity-0 transition-opacity group-hover:opacity-100"
            />
          </div>
        </div>
      </motion.div>
    </div>
  )
}
