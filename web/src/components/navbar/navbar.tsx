"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import styles from "./navbar.module.css"
import Login from "@components/login/login"

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false)
    const [showLogin, setShowLogin] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8)
        window.addEventListener("scroll", onScroll, { passive: true })
        // A refresh or back-navigation can restore a scrolled position silently.
        const frame = requestAnimationFrame(onScroll)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener("scroll", onScroll)
        }
    }, [])

    useEffect(() => {
        if (!window.location.hash.startsWith("#/")) return
        const timeout = window.setTimeout(() => setShowLogin(true), 0)
        return () => window.clearTimeout(timeout)
    }, [])

    return (
        <>
            <header className={`${styles.bar} ${scrolled ? styles.scrolled : ""}`}>
                <div className={styles.inner}>
                    <Link className={styles.logo} href="/" aria-label="Eclypte home">
                        Eclypte
                    </Link>
                    <nav className={styles.links} aria-label="Main">
                        <Link className={styles.link} href="/demo">Demo</Link>
                        <Link className={styles.link} href="/pricing">Pricing</Link>
                        <button
                            type="button"
                            className={styles.link}
                            onClick={() => setShowLogin(true)}
                        >
                            Sign in
                        </button>
                    </nav>
                </div>
            </header>
            {showLogin && <Login onClose={() => setShowLogin(false)} />}
        </>
    )
}
