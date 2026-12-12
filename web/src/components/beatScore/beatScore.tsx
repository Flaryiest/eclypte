"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import Image from "next/image"
import { Pause, Play } from "lucide-react"
import { LOOP_BEATS, LOOP_SEC, SEC_PER_BEAT, renderLoop, type Section } from "./loopAudio"
import styles from "./beatScore.module.css"

/* Mirrors CUT_LEAD_SEC and PACING_BANDS_BEATS in
   api/prototyping/edit/synthesis/rhythm.py. This sketch is only honest while it
   follows the planner's real numbers, so change them together. */
const CUT_LEAD_SEC = 0.04
const VOLUME = 0.45

type Shot = { image: string; beats: number }
type Word = { text: string; beat: number }

const SCORES: Record<Section, { label: string; hold: string; shots: Shot[]; words: Word[] }> = {
    verse: {
        label: "Verse",
        hold: "Each shot holds for 4 to 8 beats.",
        shots: [
            { image: "skyline", beats: 8 },
            { image: "cloud", beats: 4 },
            { image: "pole", beats: 4 },
        ],
        words: [
            { text: "rain", beat: 0 },
            { text: "on", beat: 4 },
            { text: "the", beat: 8 },
            { text: "rooftops", beat: 12 },
        ],
    },
    chorus: {
        label: "Chorus",
        hold: "Each shot holds for 2 to 4 beats.",
        shots: [
            { image: "street", beats: 4 },
            { image: "ramen", beats: 2 },
            { image: "highrise", beats: 2 },
            { image: "neon", beats: 4 },
            { image: "tank", beats: 2 },
            { image: "cloud", beats: 2 },
        ],
        words: [
            { text: "run", beat: 0 },
            { text: "till", beat: 2 },
            { text: "the", beat: 4 },
            { text: "neon", beat: 6 },
            { text: "burns", beat: 8 },
            { text: "out", beat: 10 },
            { text: "run", beat: 12 },
            { text: "run", beat: 14 },
        ],
    },
}

const SECTIONS: Section[] = ["verse", "chorus"]
const IMAGES = [...new Set(SECTIONS.flatMap((section) => SCORES[section].shots.map((shot) => shot.image)))]

/** Loudness of each eighth note in loopAudio's arrangement, 0 to 1. */
function loudness(section: Section, eighth: number) {
    const onBeat = eighth % 2 === 0
    const inBar = Math.floor(eighth / 2) % 4
    if (section === "verse") return inBar === 0 && onBeat ? 0.72 : onBeat ? 0.26 : 0.38
    if (!onBeat) return 0.56
    return inBar === 0 ? 1 : inBar % 2 === 1 ? 0.9 : 0.74
}

function shotAt(section: Section, beat: number) {
    let end = 0
    return SCORES[section].shots.findIndex((shot) => beat < (end += shot.beats))
}

function wordAt(section: Section, beat: number) {
    return SCORES[section].words.findLastIndex((word) => word.beat <= beat)
}

/**
 * Sixteen beats of the planner at work, drawn with the site's own artwork: the
 * picture cuts on the beat, the words land on theirs, and the sound is the
 * proof. `children` is the section's heading block.
 */
export default function BeatScore({ children }: { children: ReactNode }) {
    const [section, setSection] = useState<Section>("chorus")
    const [playing, setPlaying] = useState(false)
    const [shotIndex, setShotIndex] = useState(0)
    const [wordIndex, setWordIndex] = useState(0)

    const rootRef = useRef<HTMLDivElement>(null)
    const playheadRef = useRef<HTMLDivElement>(null)
    const contextRef = useRef<AudioContext | null>(null)
    const sourceRef = useRef<AudioBufferSourceNode | null>(null)
    const loopsRef = useRef<Partial<Record<Section, AudioBuffer>>>({})
    const frameRef = useRef(0)
    /* Context time at which the loop's beat 0 fell, and where a pause left off. */
    const originRef = useRef(0)
    const offsetRef = useRef(0)
    /* Rendering a loop is async; only the latest request may start sound. */
    const requestRef = useRef(0)

    const show = useCallback((target: Section, position: number) => {
        const cutBeat = ((position + CUT_LEAD_SEC) % LOOP_SEC) / SEC_PER_BEAT
        setShotIndex(shotAt(target, cutBeat))
        setWordIndex(wordAt(target, position / SEC_PER_BEAT))
        if (playheadRef.current) {
            playheadRef.current.style.transform = `translateX(${(position / LOOP_SEC) * 100}%)`
        }
    }, [])

    const stop = useCallback(() => {
        requestRef.current += 1
        cancelAnimationFrame(frameRef.current)
        if (sourceRef.current && contextRef.current) {
            offsetRef.current = (contextRef.current.currentTime - originRef.current) % LOOP_SEC
            sourceRef.current.stop()
            sourceRef.current = null
        }
        setPlaying(false)
    }, [])

    const start = useCallback(async (target: Section) => {
        stop()
        const request = requestRef.current
        setPlaying(true)

        let context: AudioContext
        let buffer: AudioBuffer
        try {
            context = contextRef.current ??= new AudioContext()
            await context.resume()
            buffer = loopsRef.current[target] ??= await renderLoop(target)
        } catch {
            /* Audio blocked or unsupported: fall back to the still score. */
            if (request === requestRef.current) stop()
            return
        }
        if (request !== requestRef.current) return

        const source = context.createBufferSource()
        source.buffer = buffer
        source.loop = true
        const volume = context.createGain()
        volume.gain.value = VOLUME
        source.connect(volume).connect(context.destination)
        source.start(0, offsetRef.current)
        sourceRef.current = source
        originRef.current = context.currentTime - offsetRef.current

        const tick = () => {
            const heard = context.currentTime - (context.outputLatency || 0) - originRef.current
            show(target, ((heard % LOOP_SEC) + LOOP_SEC) % LOOP_SEC)
            frameRef.current = requestAnimationFrame(tick)
        }
        tick()
    }, [show, stop])

    const choose = (next: Section) => {
        setSection(next)
        if (playing) {
            void start(next)
            return
        }
        offsetRef.current = 0
        show(next, 0)
    }

    /* Sound never outlives its picture: scrolling away or hiding the tab stops it. */
    useEffect(() => {
        const root = rootRef.current
        if (!root) return
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) stop()
        })
        const onVisibility = () => {
            if (document.hidden) stop()
        }
        observer.observe(root)
        document.addEventListener("visibilitychange", onVisibility)
        return () => {
            observer.disconnect()
            document.removeEventListener("visibilitychange", onVisibility)
            stop()
            void contextRef.current?.close()
            contextRef.current = null
        }
    }, [stop])

    const score = SCORES[section]
    const activeImage = score.shots[shotIndex]?.image

    return (
        <div ref={rootRef} className={styles.root} data-playing={playing || undefined}>
            <div className={styles.frame} role="img" aria-label="A vertical frame showing the current shot and lyric">
                {IMAGES.map((image) => (
                    <Image
                        key={image}
                        className={image === activeImage ? styles.shown : styles.waiting}
                        src={`/assets/shots/reel-${image}.webp`}
                        alt=""
                        fill
                        sizes="(max-width: 60rem) 70vw, 26rem"
                    />
                ))}
                <p className={styles.lyric}>{score.words[wordIndex]?.text}</p>
            </div>

            <div className={styles.panel}>
                {children}

                <div className={styles.player}>
                    <div className={styles.controls}>
                        <button
                            type="button"
                            className={styles.play}
                            onClick={() => (playing ? stop() : void start(section))}
                            aria-label={playing ? "Pause" : "Play with sound"}
                        >
                            {playing ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden />}
                            {playing ? "Pause" : <span>Play<span className={styles.withSound}> with sound</span></span>}
                        </button>
                        <fieldset className={styles.sections}>
                            <legend className={styles.legend}>Part of the song</legend>
                            {SECTIONS.map((option) => (
                                <label key={option} className={styles.option}>
                                    <input
                                        type="radio"
                                        name="score-section"
                                        value={option}
                                        checked={section === option}
                                        onChange={() => choose(option)}
                                    />
                                    <span>{SCORES[option].label}</span>
                                </label>
                            ))}
                        </fieldset>
                        <p className={styles.hold}>{score.hold}</p>
                    </div>

                    <div className={styles.score} aria-hidden="true">
                        <span className={styles.rowName}>Shots</span>
                        <div className={styles.shots}>
                            {score.shots.map((shot, index) => (
                                <div
                                    key={`${section}-${shot.image}`}
                                    className={index === shotIndex ? styles.shotActive : styles.shot}
                                    style={{ "--share": shot.beats / LOOP_BEATS } as CSSProperties}
                                >
                                    <Image
                                        src={`/assets/shots/reel-${shot.image}.webp`}
                                        alt=""
                                        fill
                                        sizes="(max-width: 60rem) 50vw, 26rem"
                                    />
                                </div>
                            ))}
                        </div>
                        <span className={styles.rowName}>Words</span>
                        <div className={styles.words}>
                            {score.words.map((word, index) => (
                                <span
                                    key={`${section}-${word.beat}`}
                                    className={index === wordIndex ? styles.wordActive : styles.word}
                                    style={{ "--at": word.beat / LOOP_BEATS } as CSSProperties}
                                >
                                    {word.text}
                                </span>
                            ))}
                        </div>
                        <span className={styles.rowName}>Beat</span>
                        <div className={styles.beat}>
                            {Array.from({ length: LOOP_BEATS * 2 }, (_, eighth) => (
                                <span
                                    key={eighth}
                                    className={eighth % 8 === 0 ? styles.downbeat : undefined}
                                    style={{ "--level": loudness(section, eighth) } as CSSProperties}
                                />
                            ))}
                        </div>
                        <div className={styles.track}>
                            <div ref={playheadRef} className={styles.playhead} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
