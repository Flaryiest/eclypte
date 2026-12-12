import type { Metadata } from "next";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import Navbar from "@components/navbar/navbar";
import Footer from "@components/footer/footer";
import BeatScore from "@components/beatScore/beatScore";
import { DemoReel, DemoTile } from "@components/demo/demoPlayer";
import { FilmScreen } from "@components/film/film";
import ui from "./marketing.module.css";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Eclypte, AMVs cut to the beat",
  description: "Upload a film and a song, and Eclypte cuts the AMV.",
};

const STEPS = [
  {
    title: "Upload your clips.",
    line: "An MP4 film and a song in WAV, MP3, M4A, AAC, FLAC or OGG.",
  },
  {
    title: "Choose your style.",
    line: "Pick the stretch of song and write a short brief. Eclypte chooses the shots, and adds lyrics, hook text or a colour grade where they fit.",
  },
  {
    title: "Export & share.",
    line: "Vertical for Reels or widescreen for YouTube. Approve the cut and its caption, then post it to Instagram or download the file.",
  },
];

/* Phones get the artwork's own portrait crop instead of a slice of the wide one. */
function HeroPicture() {
  const common = { alt: "", sizes: "100vw" };
  const { props: wide } = getImageProps({
    ...common,
    src: "/assets/hero/one-xl.webp",
    width: 3200,
    height: 1786,
    loading: "eager",
    fetchPriority: "high",
  });
  const { props: tall } = getImageProps({
    ...common,
    src: "/assets/hero/one-mobile-portrait.webp",
    width: 1440,
    height: 2560,
  });
  return (
    <picture>
      <source media="(max-width: 40rem)" srcSet={tall.srcSet} sizes="100vw" />
      <img {...wide} alt="" className={styles.heroArt} />
    </picture>
  );
}

export default function Home() {
  return (
    <div className={ui.page} data-theme="night">
      <Navbar />
      <DemoReel>
        <main>
          <section className={styles.hero}>
            <HeroPicture />
            <div className={ui.container}>
              <h1 className={ui.headline}>Building Dreams.</h1>
              <p className={`${ui.line} ${styles.heroLine}`}>Upload a film and a song, and Eclypte cuts the AMV.</p>
              <Link className={ui.primary} href="/dashboard">Get started for free</Link>
            </div>
          </section>

          <section id="cuts" className={styles.film}>
            <div className={ui.container}>
              <div className={ui.head}>
                <h2 className={ui.heading}>A whole film in, a finished edit out.</h2>
                <p className={ui.lead}>
                  Eclypte finds the beats, picks the shots and cuts them together.
                </p>
              </div>
              <FilmScreen
                id="babydoll"
                loop="/demo/loops/Babydoll.mp4"
                full="/demo/web/Babydoll.mp4"
                poster="/demo/posters/BabydollTunnel.webp"
                label="Project Hail Mary cut to Babydoll"
              />
              <p className={ui.caption}>
                <span>Project Hail Mary</span> cut to Babydoll
              </p>
            </div>
          </section>

          <section className={styles.score}>
            <div className={ui.container}>
              <BeatScore>
                <div className={styles.scoreHead}>
                  <h2 className={ui.heading}>Cuts that land on the beat.</h2>
                  <p className={ui.lead}>
                    Choruses cut twice as fast as verses, and each cut goes in 0.04&nbsp;seconds
                    early, the way an editor does it.
                  </p>
                </div>
              </BeatScore>
            </div>
          </section>

          <section className={styles.more}>
            <div className={ui.container}>
              <div className={ui.head}>
                <h2 className={`${ui.heading} ${ui.wide}`}>More from the cutting room.</h2>
                <Link className={ui.quiet} href="/demo">See the demo page</Link>
              </div>
                <div className={styles.reels} data-kind="product">
                  <figure>
                    <DemoTile
                      id="shape"
                      src="/demo/web/ShapeOfYou.mp4"
                      poster="/demo/posters/ShapeOfYouPlanet.webp"
                      label="Super Mario Galaxy cut to Shape of You"
                    />
                    <figcaption className={ui.caption}>
                      <span>Super Mario Galaxy</span> cut to Shape of You
                    </figcaption>
                  </figure>
                  <figure>
                    <DemoTile
                      id="headshot"
                      src="/demo/web/Headshot.mp4"
                      poster="/demo/posters/HeadshotSilhouette.webp"
                      label="Project Hail Mary cut to Headshot"
                    />
                    <figcaption className={ui.caption}>
                      <span>Project Hail Mary</span> cut to Headshot
                    </figcaption>
                  </figure>
                  <figure className={styles.tallReel}>
                    <DemoTile
                      id="mobile"
                      orientation="portrait"
                      src="/demo/web/ShapeOfYouMobile.mp4"
                      poster="/demo/posters/ShapeOfYouMobileLuigi.webp"
                      label="Super Mario Galaxy cut to Shape of You, vertical"
                    />
                    <figcaption className={ui.caption}>
                      <span>Vertical</span> for Reels
                    </figcaption>
                  </figure>
                </div>
            </div>
          </section>

          <section id="steps" className={styles.steps}>
            <div className={`${ui.container} ${styles.stepsGrid}`}>
              <h2 className={ui.heading}>Get your content in front of your audience.</h2>
              <ol className={styles.stepList}>
                {STEPS.map((step) => (
                  <li key={step.title}>
                    <h3 className={styles.stepTitle}>{step.title}</h3>
                    <p className={styles.stepLine}>{step.line}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className={styles.close}>
            <Image
              src="/assets/shots/street-wide.webp"
              alt=""
              fill
              sizes="(max-width: 40rem) 220vw, 100vw"
              className={styles.closeArt}
            />
            <div className={`${ui.container} ${styles.closeRow}`}>
              <h2 className={styles.closeHeading}>Crafted for creators, by creators.</h2>
              <div className={styles.closeBody}>
                <p className={ui.line}>
                  Eclypte was born from a passion for anime. We understand the love and effort that
                  goes into every cut, every beat. Our mission is to make AMV creation accessible,
                  intuitive and fun for everyone.
                </p>
                <Link className={ui.primary} href="/dashboard">Get started for free</Link>
              </div>
            </div>
          </section>
        </main>
      </DemoReel>
      <Footer />
    </div>
  );
}
