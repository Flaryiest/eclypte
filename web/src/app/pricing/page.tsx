import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Check } from "lucide-react"
import Navbar from "@components/navbar/navbar"
import Footer from "@components/footer/footer"
import ui from "../marketing.module.css"
import styles from "./pricing.module.css"

export const metadata: Metadata = {
    title: "Pricing, Eclypte",
    description: "Start free, then $12 or $29 a month. Plans are month to month.",
}

type Tier = {
    name: string
    price: string
    period: string
    tagline: string
    features: string[]
    cta: string
    /** The plan that gets the page's one filled button. */
    lead?: boolean
}

const TIERS: Tier[] = [
    {
        name: "Free",
        price: "$0",
        period: "forever",
        tagline: "Cut your first AMVs and see the agent work.",
        features: ["3 edits / month", "1080p render", "Eclypte watermark", "Community support"],
        cta: "Start free",
    },
    {
        name: "Creator",
        price: "$12",
        period: "/ month",
        tagline: "For creators shipping reels on a schedule.",
        features: [
            "Unlimited edits",
            "4K render",
            "No watermark",
            "Publish straight to Instagram",
            "Priority render queue",
        ],
        cta: "Go Creator",
        lead: true,
    },
    {
        name: "Studio",
        price: "$29",
        period: "/ month",
        tagline: "For channels and teams running volume.",
        features: [
            "Everything in Creator",
            "Higher render concurrency",
            "Early access to new features",
            "Priority support",
        ],
        cta: "Go Studio",
    },
]

const FAQ: { q: string; a: string }[] = [
    {
        q: "What counts as an edit?",
        a: "One song paired with one source video, planned and rendered into a finished AMV. Re-rendering the same edit doesn’t count again.",
    },
    {
        q: "Can I cancel anytime?",
        a: "Yes, plans are month to month. Cancel whenever and you keep access through the end of the billing period.",
    },
    {
        q: "What formats can I export?",
        a: "Reels 9:16 and YouTube 16:9, with audio trimming and crop focus. Bring an MP4 film and a song in WAV, MP3, M4A, AAC, FLAC or OGG.",
    },
    {
        q: "Who owns the videos?",
        a: "You do. Eclypte never claims rights to your renders. Make sure you have the rights to the source material you upload.",
    },
]

export default function PricingPage() {
    return (
        <div className={ui.page} data-theme="night">
            <Navbar />
            <main>
                <section className={styles.top}>
                    <div className={styles.sky}>
                        <Image
                            src="/assets/shots/sky-wide.webp"
                            alt=""
                            fill
                            sizes="(max-width: 40rem) 260vw, 100vw"
                            loading="eager"
                            fetchPriority="high"
                        />
                    </div>
                    <div className={`${ui.container} ${styles.intro}`}>
                        <h1 className={ui.headline}>Simple, while you create.</h1>
                        <p className={ui.line}>
                            Start free. Upgrade when you ship. No render is locked behind a contract.
                        </p>
                    </div>
                    <div className={ui.container}>
                        <div className={styles.plans}>
                            {TIERS.map((tier) => (
                                <article key={tier.name} className={styles.plan}>
                                    {/* Heading so screen-reader users can jump between plans. */}
                                    <h2 className={styles.name}>{tier.name}</h2>
                                    <p className={styles.price}>
                                        {tier.price}
                                        <span>{tier.period}</span>
                                    </p>
                                    <p className={styles.tagline}>{tier.tagline}</p>
                                    <ul className={styles.features}>
                                        {tier.features.map((feature) => (
                                            <li key={feature}>
                                                <Check size={18} strokeWidth={2} aria-hidden />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                    <Link href="/dashboard" className={tier.lead ? ui.primary : ui.quiet}>
                                        {tier.cta}
                                    </Link>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className={styles.faq}>
                    <div className={ui.container}>
                        <h2 className={ui.heading}>The fine print.</h2>
                        <dl className={styles.questions}>
                            {FAQ.map((item) => (
                                <div key={item.q}>
                                    <dt className={styles.question}>{item.q}</dt>
                                    <dd className={styles.answer}>{item.a}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    )
}
