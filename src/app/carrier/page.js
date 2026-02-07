'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Truck, Package, ArrowRight, ArrowLeft, BarChart3, AlertTriangle, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import styles from './page.module.css';

export default function CarrierPage() {
    const router = useRouter();
    const [packages, setPackages] = useState([]);
    const [viewMode, setViewMode] = useState('ethical'); // 'traditional' or 'ethical'

    useEffect(() => {
        const stored = localStorage.getItem('packages');
        if (stored) {
            setPackages(JSON.parse(stored));
        } else {
            router.push('/shipper');
        }
    }, [router]);

    const handleNext = () => {
        router.push('/last-mile');
    };

    const handleBack = () => {
        router.push('/shipper');
    };

    // Sort packages based on view mode
    const sortedPackages = [...packages].sort((a, b) => {
        if (viewMode === 'traditional') {
            // FIFO - by timestamp
            return new Date(a.timestamp) - new Date(b.timestamp);
        } else {
            // Ethical - by score descending
            return b.ethicalScore - a.ethicalScore;
        }
    });

    // Calculate insights
    const criticalCount = packages.filter(p => p.priority === 'Critical').length;
    const highCount = packages.filter(p => p.priority === 'High').length;
    const mediumCount = packages.filter(p => p.priority === 'Medium').length;

    const getPriorityClass = (priority) => {
        const priorityMap = {
            'Critical': styles.critical,
            'High': styles.high,
            'Medium': styles.medium,
            'Standard': styles.standard,
            'Low': styles.low,
            'Very Low': styles.low,
        };
        return priorityMap[priority] || styles.standard;
    };

    return (
        <div className={styles.pageContainer}>
            <div className={styles.header}>
                <h1 className={styles.title}>Carrier View & Package Labeling</h1>
                <p className={styles.subtitle}>
                    Review EIPS (Ethical Importance & Priority Score) and prioritize based on human impact
                </p>
            </div>

            <div className={styles.contentGrid}>
                {/* Insights Panel */}
                <div className={styles.insightsPanel}>
                    <h2 className={styles.sectionTitle}>
                        <BarChart3 size={24} />
                        Carrier Insights
                    </h2>

                    <div className={styles.statsGrid}>
                        <div className={styles.statCard} style={{ borderLeft: '4px solid var(--critical)' }}>
                            <div className={styles.statValue}>{criticalCount}</div>
                            <div className={styles.statLabel}>Critical Packages</div>
                        </div>
                        <div className={styles.statCard} style={{ borderLeft: '4px solid var(--high)' }}>
                            <div className={styles.statValue}>{highCount}</div>
                            <div className={styles.statLabel}>High Priority</div>
                        </div>
                        <div className={styles.statCard} style={{ borderLeft: '4px solid var(--medium)' }}>
                            <div className={styles.statValue}>{mediumCount}</div>
                            <div className={styles.statLabel}>Medium Priority</div>
                        </div>
                        <div className={styles.statCard} style={{ borderLeft: '4px solid var(--primary)' }}>
                            <div className={styles.statValue}>{packages.length}</div>
                            <div className={styles.statLabel}>Total Packages</div>
                        </div>
                    </div>

                    <div className={styles.recommendation}>
                        <AlertTriangle size={20} />
                        <div>
                            <strong>Handling Recommendation</strong>
                            <p>Critical packages should be assigned to earliest routes to minimize human risk.</p>
                        </div>
                    </div>

                    <div className={styles.viewToggle}>
                        <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            <TrendingUp size={18} style={{ display: 'inline', marginRight: '8px' }} />
                            View Comparison
                        </h3>
                        <div className={styles.toggleButtons}>
                            <button
                                className={`${styles.toggleBtn} ${viewMode === 'traditional' ? styles.active : ''}`}
                                onClick={() => setViewMode('traditional')}
                            >
                                Traditional View
                            </button>
                            <button
                                className={`${styles.toggleBtn} ${viewMode === 'ethical' ? styles.active : ''}`}
                                onClick={() => setViewMode('ethical')}
                            >
                                Ethical View
                            </button>
                        </div>
                        <p className={styles.toggleHint}>
                            {viewMode === 'traditional'
                                ? '📦 FIFO ordering - packages shown in submission order'
                                : '🧠 Ethical ordering - sorted by human impact priority'}
                        </p>
                    </div>
                </div>

                {/* Package List */}
                <div className={styles.packageList}>
                    <h2 className={styles.sectionTitle}>
                        <Package size={24} />
                        Package List
                        <span className={styles.badge}>{sortedPackages.length} items</span>
                    </h2>

                    <div className={styles.tableContainer}>
                        <table className={styles.packageTable}>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Product</th>
                                    <th>Destination</th>
                                    <th>Impact Archetype</th>
                                    <th>Priority</th>
                                    <th>EIPS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedPackages.map((pkg, index) => (
                                    <motion.tr
                                        key={pkg.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className={styles.tableRow}
                                    >
                                        <td className={styles.indexCell}>{index + 1}</td>
                                        <td className={styles.productCell}>
                                            <strong>{pkg.productName}</strong>
                                        </td>
                                        <td className={styles.locationCell}>{pkg.location}</td>
                                        <td className={styles.domainCell}>
                                            <span className={styles.domainBadge}>{pkg.topArchetype}</span>
                                        </td>
                                        <td>
                                            <span className={`${styles.priorityBadge} ${getPriorityClass(pkg.priority)}`}>
                                                {pkg.priority}
                                            </span>
                                        </td>
                                        <td className={styles.scoreCell}>
                                            <div className={styles.scoreDisplay}>{pkg.ethicalScore}</div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <motion.button
                className={`btn ${styles.backBtn}`}
                onClick={handleBack}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{
                    position: 'fixed',
                    bottom: '2rem',
                    left: '2rem',
                    background: 'var(--surface)',
                    borderColor: 'var(--border)'
                }}
            >
                <ArrowLeft size={20} />
                Back to Shipper
            </motion.button>

            <motion.button
                className={`btn ${styles.nextBtn}`}
                onClick={handleNext}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
            >
                Proceed to Last-Mile Delivery
                <ArrowRight size={20} />
            </motion.button>
        </div>
    );
}
