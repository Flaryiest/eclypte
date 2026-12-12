import styles from "./footer.module.css"
import Link from "next/link"

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.inner}>
                <p className={styles.legal}>© 2026 Eclypte. All rights reserved.</p>
                <nav className={styles.links} aria-label="Footer">
                    <Link className={styles.link} href="/demo">Demo</Link>
                    <Link className={styles.link} href="/pricing">Pricing</Link>
                    <a className={styles.link} href="https://twitter.com/eclypte" target="_blank" rel="noopener noreferrer">Twitter</a>
                    <a className={styles.link} href="https://linkedin.com/company/eclypte" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                    <a className={styles.link} href="mailto:info@eclypte.com">info@eclypte.com</a>
                </nav>
            </div>
        </footer>
    )
}
