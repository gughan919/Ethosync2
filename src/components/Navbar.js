'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
    return (
        <nav className={styles.navbar}>
            <div className={styles.logoContainer}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={24} color="var(--primary)" />
                    <span className={styles.brandName}>EthoSync</span>
                </div>
                <span className={styles.tagline}>Aligning Logistics with Human Values</span>
            </div>

            <div className={styles.navLinks}>
                <Link href="/shipper" className={styles.navLink}>Shipper Account</Link>
                <Link href="/carrier" className={styles.navLink}>Carrier Insights</Link>
                <Link href="/last-mile" className={styles.navLink}>Last-Mile Delivery</Link>
            </div>
        </nav>
    );
}
