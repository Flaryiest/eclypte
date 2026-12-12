"use client"

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { Play } from "lucide-react"
import styles from "./demoPlayer.module.css"

type ReelContext = {
    activeId: string | null
    setActiveId: (id: string | null) => void
}

const DemoReelContext = createContext<ReelContext>({
    activeId: null,
    setActiveId: () => {},
})

/**
 * Tracks which cut is playing with sound, so only ONE full video is ever mounted
 * at a time. Wrap every DemoTile and FilmScreen on a page in the same reel.
 */
export function DemoReel({ children }: { children: ReactNode }) {
    const [activeId, setActiveId] = useState<string | null>(null)
    return (
        <DemoReelContext.Provider value={{ activeId, setActiveId }}>
            {children}
        </DemoReelContext.Provider>
    )
}

export function useDemoReel() {
    return useContext(DemoReelContext)
}

type DemoTileProps = {
    id: string
    src: string
    poster: string
    label: string
    orientation?: "landscape" | "portrait"
}

/** A cut behind its poster: the video is only mounted, and fetched, on click. */
export function DemoTile({ id, src, poster, label, orientation = "landscape" }: DemoTileProps) {
    const { activeId, setActiveId } = useDemoReel()
    const active = activeId === id
    const videoRef = useRef<HTMLVideoElement>(null)
    const posterButtonRef = useRef<HTMLButtonElement>(null)
    // The play button unmounts when the video mounts (and vice versa on end);
    // without handoff, keyboard focus falls back to <body> both times.
    useEffect(() => {
        if (active) {
            videoRef.current?.focus()
        }
    }, [active])

    return (
        <div className={`${styles.tile} ${orientation === "portrait" ? styles.portrait : styles.landscape}`}>
            {active ? (
                <video
                    ref={videoRef}
                    className={styles.media}
                    src={src}
                    poster={poster}
                    controls
                    autoPlay
                    playsInline
                    preload="auto"
                    aria-label={label}
                    onEnded={() => {
                        setActiveId(null)
                        // Runs before the poster button remounts; refocus after paint.
                        requestAnimationFrame(() => posterButtonRef.current?.focus())
                    }}
                />
            ) : (
                <button
                    ref={posterButtonRef}
                    type="button"
                    className={styles.posterButton}
                    onClick={() => setActiveId(id)}
                    aria-label={`Play ${label}`}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className={styles.media} src={poster} alt="" loading="lazy" />
                    <span className={styles.playIcon} aria-hidden>
                        <Play size={22} fill="currentColor" strokeWidth={0} />
                    </span>
                </button>
            )}
        </div>
    )
}
