/* A short synthesised loop for the landing page's beat score. Everything is made
   with Web Audio, so the page ships no audio file and no licensed music. */

export type Section = "verse" | "chorus"

export const BPM = 120
export const LOOP_BEATS = 16
export const SEC_PER_BEAT = 60 / BPM
export const LOOP_SEC = LOOP_BEATS * SEC_PER_BEAT

const SAMPLE_RATE = 44100
const SILENCE = 0.0001

/* One chord per bar: A minor, F, C, G. `root` drives the bass, `notes` the pad. */
const BARS = [
    { root: 55, notes: [220, 261.63, 329.63] },
    { root: 43.65, notes: [174.61, 220, 261.63] },
    { root: 65.41, notes: [196, 261.63, 329.63] },
    { root: 49, notes: [196, 246.94, 293.66] },
]

function envelope(ctx: OfflineAudioContext, at: number, peak: number, length: number) {
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(peak, at)
    gain.gain.exponentialRampToValueAtTime(SILENCE, at + length)
    gain.connect(ctx.destination)
    return gain
}

function kick(ctx: OfflineAudioContext, at: number, peak: number) {
    const osc = ctx.createOscillator()
    osc.frequency.setValueAtTime(150, at)
    osc.frequency.exponentialRampToValueAtTime(45, at + 0.09)
    osc.connect(envelope(ctx, at, peak, 0.28))
    osc.start(at)
    osc.stop(at + 0.3)
}

function noise(
    ctx: OfflineAudioContext,
    buffer: AudioBuffer,
    at: number,
    { type, frequency, peak, length }: { type: BiquadFilterType; frequency: number; peak: number; length: number },
) {
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = frequency
    source.connect(filter).connect(envelope(ctx, at, peak, length))
    source.start(at)
    source.stop(at + length)
}

function tone(
    ctx: OfflineAudioContext,
    at: number,
    { type, frequency, cutoff, peak, length }: { type: OscillatorType; frequency: number; cutoff: number; peak: number; length: number },
) {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.value = frequency
    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.value = cutoff
    osc.connect(filter).connect(envelope(ctx, at, peak, length))
    osc.start(at)
    osc.stop(at + length)
}

/** Renders one seamless 16-beat loop for the given song section. */
export function renderLoop(section: Section): Promise<AudioBuffer> {
    const ctx = new OfflineAudioContext(1, LOOP_SEC * SAMPLE_RATE, SAMPLE_RATE)
    const hiss = ctx.createBuffer(1, SAMPLE_RATE * 0.2, SAMPLE_RATE)
    const samples = hiss.getChannelData(0)
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1

    const chorus = section === "chorus"
    for (let beat = 0; beat < LOOP_BEATS; beat += 1) {
        const at = beat * SEC_PER_BEAT
        const bar = BARS[Math.floor(beat / 4)]
        const inBar = beat % 4

        if (inBar === 0) {
            for (const frequency of bar.notes) {
                tone(ctx, at, { type: "sawtooth", frequency, cutoff: chorus ? 1400 : 700, peak: 0.07, length: 4 * SEC_PER_BEAT })
            }
        }
        if (chorus || inBar === 0) kick(ctx, at, chorus ? 0.7 : 0.5)
        if (chorus && inBar % 2 === 1) noise(ctx, hiss, at, { type: "bandpass", frequency: 1800, peak: 0.4, length: 0.16 })
        noise(ctx, hiss, at + SEC_PER_BEAT / 2, { type: "highpass", frequency: 8000, peak: chorus ? 0.16 : 0.07, length: 0.05 })
        if (chorus) {
            for (const offset of [0, SEC_PER_BEAT / 2]) {
                tone(ctx, at + offset, { type: "triangle", frequency: bar.root * 2, cutoff: 500, peak: 0.28, length: 0.22 })
            }
        }
    }
    return ctx.startRendering()
}
