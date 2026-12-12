import type { Metadata } from "next"
import Link from "next/link"
import Navbar from "@components/navbar/navbar"
import Footer from "@components/footer/footer"
import { DemoReel, DemoTile } from "@components/demo/demoPlayer"
import { FilmScreen } from "@components/film/film"
import ui from "../marketing.module.css"
import styles from "./demo.module.css"

export const metadata: Metadata = {
    title: "Demo, AMVs cut by Eclypte",
    description: "Four finished cuts, each made from one song and one film.",
}

const STEPS = [
    {
        title: "Upload your clips",
        line: "One MP4 film and one song. The agent takes it from there.",
    },
    {
        title: "Choose your style",
        line: "Pick Reels or YouTube, set the trim and write a creative brief.",
    },
    {
        title: "Render & share",
        line: "It renders in the cloud. Send it to Instagram when you’re happy with it.",
    },
]

export default function DemoPage() {
    return (
        <div className={ui.page} data-theme="night">
            <Navbar />
            <DemoReel>
                <main>
                    <section>
                        <FilmScreen
                            id="babydoll"
                            className={styles.opener}
                            loop="/demo/loops/BabydollStation.mp4"
                            full="/demo/web/Babydoll.mp4"
                            poster="/demo/posters/BabydollStation.webp"
                            label="Project Hail Mary cut to Babydoll"
                        >
                            <h1 className={ui.headline}>See Eclypte in motion.</h1>
                            <p className={`${ui.line} ${styles.openerLine}`}>
                                One song and one film, cut to the beat and rendered in the cloud.
                            </p>
                        </FilmScreen>
                        <div className={ui.container}>
                            <p className={`${ui.caption} ${styles.credit}`}>
                                <span>Project Hail Mary</span> cut to Babydoll
                                <time dateTime="PT1M40S">1:40</time>
                            </p>
                        </div>
                    </section>

                    <section className={styles.gallery}>
                        <div className={ui.container}>
                            <div className={ui.head}>
                                <h2 className={`${ui.heading} ${ui.wide}`}>More from the cutting room.</h2>
                                <p className={ui.lead}>
                                    Impact frames land on the downbeats. Holds breathe through the verse.
                                </p>
                            </div>
                            <div className={styles.cuts} data-kind="product">
                                <figure className={styles.full}>
                                    <DemoTile
                                        id="shape"
                                        src="/demo/web/ShapeOfYou.mp4"
                                        poster="/demo/posters/ShapeOfYouPlanet.webp"
                                        label="Super Mario Galaxy cut to Shape of You"
                                    />
                                    <figcaption className={`${ui.caption} ${styles.credit}`}>
                                        <span>Super Mario Galaxy</span> cut to Shape of You
                                        <time dateTime="PT4M23S">4:23</time>
                                    </figcaption>
                                </figure>
                                <figure className={styles.tall}>
                                    <DemoTile
                                        id="mobile"
                                        orientation="portrait"
                                        src="/demo/web/ShapeOfYouMobile.mp4"
                                        poster="/demo/posters/ShapeOfYouMobileLuigi.webp"
                                        label="Super Mario Galaxy cut to Shape of You, vertical"
                                    />
                                    <figcaption className={`${ui.caption} ${styles.credit}`}>
                                        <span>Vertical</span> for Reels
                                        <time dateTime="PT1M14S">1:14</time>
                                    </figcaption>
                                </figure>
                                <figure>
                                    <DemoTile
                                        id="headshot"
                                        src="/demo/web/Headshot.mp4"
                                        poster="/demo/posters/HeadshotSilhouette.webp"
                                        label="Project Hail Mary cut to Headshot"
                                    />
                                    <figcaption className={`${ui.caption} ${styles.credit}`}>
                                        <span>Project Hail Mary</span> cut to Headshot
                                        <time dateTime="PT3M59S">3:59</time>
                                    </figcaption>
                                </figure>
                            </div>
                        </div>
                    </section>

                    <section className={styles.how}>
                        <div className={ui.container}>
                            <h2 className={ui.heading}>Three steps. No timeline scrubbing.</h2>
                            <ol className={styles.steps}>
                                {STEPS.map((step) => (
                                    <li key={step.title}>
                                        <h3 className={styles.stepTitle}>{step.title}</h3>
                                        <p className={ui.lead}>{step.line}</p>
                                    </li>
                                ))}
                            </ol>
                            <Link className={ui.primary} href="/dashboard">Make your own</Link>
                        </div>
                    </section>
                </main>
            </DemoReel>
            <Footer />
        </div>
    )
}
