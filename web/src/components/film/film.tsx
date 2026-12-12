"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { useDemoReel } from "@components/demo/demoPlayer"
import styles from "./film.module.css"

type LoopProps = {
    src: string
    poster: string
    label: string
    className?: string
}

/**
 * A short, silent loop that behaves: it shows its poster until it is on screen,
 * stops when it leaves, never autoplays under reduced motion, and always has a
 * visible pause control.
 */
export function FilmLoop({ src, poster, label, className }: LoopProps) {
    const videoRef = useRef<HTMLVideoElement>(null)
    /* Set once the visitor uses the control; from then on their choice wins. */
    const heldRef = useRef(false)
    const [running, setRunning] = useState(false)

    useEffect(() => {
        const video = videoRef.current
        if (!video) return
        heldRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) video.pause()
                else if (!heldRef.current) void video.play().catch(() => {})
            },
            { threshold: 0.25 },
        )
        observer.observe(video)
        return () => observer.disconnect()
    }, [])

    const toggle = () => {
        const video = videoRef.current
        if (!video) return
        heldRef.current = !video.paused
        if (video.paused) void video.play().catch(() => {})
        else video.pause()
    }

    return (
        <div className={`${styles.loop} ${className ?? ""}`}>
            <video
                ref={videoRef}
                className={styles.media}
                src={src}
                poster={poster}
                muted
                loop
                playsInline
                preload="none"
                aria-label={label}
                onPlay={() => setRunning(true)}
                onPause={() => setRunning(false)}
            />
            <button
                type="button"
                className={styles.toggle}
                onClick={toggle}
                aria-label={running ? "Pause clip" : "Play clip"}
            >
                {running ? <Pause size={18} fill="currentColor" strokeWidth={0} aria-hidden /> : <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden />}
            </button>
        </div>
    )
}

type ScreenProps = {
    /** Unique within the page's DemoReel, so opening one cut closes the others. */
    id: string
    loop: string
    full: string
    poster: string
    label: string
    className?: string
    /** Words laid over the silent loop; they step aside while the cut plays. */
    children?: ReactNode
}

/**
 * The big screen: a silent loop until asked, then the whole cut with sound.
 * Must sit inside a DemoReel.
 */
export function FilmScreen({ id, loop, full, poster, label, className, children }: ScreenProps) {
    const { activeId, setActiveId } = useDemoReel()
    const open = activeId === id
    const fullRef = useRef<HTMLVideoElement>(null)
    const watchRef = useRef<HTMLButtonElement>(null)
    const screenClass = `${styles.screen} ${className ?? ""}`

    /* The button that opened it unmounts; hand keyboard focus to the player. */
    useEffect(() => {
        if (open) fullRef.current?.focus()
    }, [open])

    if (open) {
        return (
            <div className={screenClass}>
                {children && <div className={styles.unseen}>{children}</div>}
                <video
                    ref={fullRef}
                    className={styles.whole}
                    src={full}
                    poster={poster}
                    controls
                    autoPlay
                    playsInline
                    aria-label={label}
                    onEnded={() => {
                        setActiveId(null)
                        requestAnimationFrame(() => watchRef.current?.focus({ preventScroll: true }))
                    }}
                />
            </div>
        )
    }

    return (
        <div className={screenClass}>
            <FilmLoop src={loop} poster={poster} label={`${label}, silent preview`} className={styles.fill} />
            {children && <div className={styles.ground} />}
            <div className={styles.over}>
                {children}
                <button ref={watchRef} type="button" className={styles.watch} onClick={() => setActiveId(id)}>
                    <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden />
                    Watch with sound
                </button>
            </div>
        </div>
    )
}
