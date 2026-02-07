'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Package, MapPin, Info, ArrowRight, Sparkles, Trash2, RotateCcw, Archive } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GooglePlacesAutocomplete from '@/components/GooglePlacesAutocomplete';
import { analyzePackage } from '@/utils/ethicalAnalysis';
import styles from './page.module.css';

export default function ShipperPage() {
    const router = useRouter();
    const [productName, setProductName] = useState('');
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [packages, setPackages] = useState([]);
    const [showTooltip, setShowTooltip] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [archivedPackages, setArchivedPackages] = useState([]);

    // Load existing packages from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem('packages');
        if (stored) {
            try {
                setPackages(JSON.parse(stored));
            } catch (error) {
                console.error('Error loading packages:', error);
            }
        }

        const storedArchived = localStorage.getItem('archived_packages');
        if (storedArchived) {
            try {
                setArchivedPackages(JSON.parse(storedArchived));
            } catch (error) {
                console.error('Error loading archived packages:', error);
            }
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!productName.trim() || !selectedLocation) {
            alert('Please enter both product name and destination');
            return;
        }

        setIsAnalyzing(true);
        try {
            // Analyze the package using our semantic NLP engine
            const analysis = await analyzePackage(
                productName,
                selectedLocation.description,
                selectedLocation.coordinates
            );

            // Add to packages list
            const updatedPackages = [...packages, { id: Date.now(), ...analysis }];
            setPackages(updatedPackages);

            // Save to localStorage immediately
            localStorage.setItem('packages', JSON.stringify(updatedPackages));

            // Reset form
            setProductName('');
            setSelectedLocation(null);
        } catch (error) {
            console.error('Analysis error:', error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleDelete = (id) => {
        const updated = packages.filter(p => p.id !== id);
        setPackages(updated);
        localStorage.setItem('packages', JSON.stringify(updated));
    };

    const handleArchive = (pkg) => {
        // Remove from active
        const updatedActive = packages.filter(p => p.id !== pkg.id);
        setPackages(updatedActive);
        localStorage.setItem('packages', JSON.stringify(updatedActive));

        // Add to archive
        const updatedArchived = [pkg, ...archivedPackages];
        setArchivedPackages(updatedArchived);
        localStorage.setItem('archived_packages', JSON.stringify(updatedArchived));
    };

    const handleReset = () => {
        if (confirm('Are you sure you want to clear all packages?')) {
            setPackages([]);
            localStorage.removeItem('packages');
        }
    };

    const handleNext = () => {
        if (packages.length === 0) {
            alert('Please add at least one package before proceeding');
            return;
        }

        // Store packages in localStorage for next pages
        localStorage.setItem('packages', JSON.stringify(packages));
        router.push('/carrier');
    };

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
                <h1 className={styles.title}>Shipper Order & Ethical Analysis</h1>
                <p className={styles.subtitle}>
                    Our Orchestro-aligned AI infers human value and ethical priority using text embeddings
                </p>
            </div>

            <div className={styles.contentGrid}>
                {/* Input Section */}
                <div className={styles.inputSection}>
                    <h2 className={styles.sectionTitle}>
                        <Package size={24} />
                        Package Details
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Product Name</label>
                            <input
                                type="text"
                                className="input-field"
                                placeholder="e.g., Insulin Injection, Legal Documents, Groceries"
                                value={productName}
                                onChange={(e) => setProductName(e.target.value)}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>
                                <MapPin size={16} style={{ display: 'inline', marginRight: '4px' }} />
                                Destination
                            </label>
                            <GooglePlacesAutocomplete
                                onSelect={setSelectedLocation}
                                value={selectedLocation}
                            />
                        </div>

                        {selectedLocation && (
                            <div className={styles.mapContainer}>
                                <iframe
                                    width="100%"
                                    height="100%"
                                    frameBorder="0"
                                    style={{ border: 0 }}
                                    src={`https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${selectedLocation.coordinates.lat},${selectedLocation.coordinates.lng}`}
                                    allowFullScreen
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            className={`btn ${styles.submitBtn}`}
                            disabled={isAnalyzing}
                        >
                            {isAnalyzing ? (
                                <>
                                    <div className={styles.spinner}></div>
                                    Running Inference...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={18} />
                                    Analyze Package
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Info Panel */}
                <div className={styles.inputSection}>
                    <h2 className={styles.sectionTitle}>
                        <Info size={24} />
                        Why This Matters
                        <span
                            className={styles.tooltip}
                            onMouseEnter={() => setShowTooltip(true)}
                            onMouseLeave={() => setShowTooltip(false)}
                        >
                            <Info size={16} />
                        </span>
                    </h2>

                    <AnimatePresence>
                        {showTooltip && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                style={{
                                    background: 'var(--surface)',
                                    padding: '1rem',
                                    borderRadius: 'var(--radius)',
                                    marginBottom: '1rem',
                                    border: '1px solid var(--primary)',
                                }}
                            >
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                    Our ethical AI improves real-world safety by automatically prioritizing deliveries
                                    that could impact human well-being, ensuring critical packages reach their
                                    destination when it matters most.
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                        <h3 style={{ color: 'var(--primary)', marginBottom: '1rem', fontSize: '1.1rem' }}>
                            🧠 Automatic Ethical Inference
                        </h3>
                        <p style={{ marginBottom: '1.5rem' }}>
                            Our local BERT-based model (Transformers.js) analyzes your package details without an external API:
                        </p>

                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ marginBottom: '0.75rem', paddingLeft: '1.5rem', position: 'relative' }}>
                                <span style={{ position: 'absolute', left: 0, color: 'var(--primary)' }}>✓</span>
                                <strong>Impact Archetype</strong> - Life-Critical, Health & Safety, etc.
                            </li>
                            <li style={{ marginBottom: '0.75rem', paddingLeft: '1.5rem', position: 'relative' }}>
                                <span style={{ position: 'absolute', left: 0, color: 'var(--primary)' }}>✓</span>
                                <strong>EIPS Score</strong> - Ethical Importance & Priority Score (0-100)
                            </li>
                            <li style={{ marginBottom: '0.75rem', paddingLeft: '1.5rem', position: 'relative' }}>
                                <span style={{ position: 'absolute', left: 0, color: 'var(--primary)' }}>✓</span>
                                <strong>Context Multipliers</strong> - Time Sensitivity (TSM), Location Risk (LRM)
                            </li>
                            <li style={{ marginBottom: '0.75rem', paddingLeft: '1.5rem', position: 'relative' }}>
                                <span style={{ position: 'absolute', left: 0, color: 'var(--primary)' }}>✓</span>
                                <strong>Priority Level</strong> - From Critical to Low
                            </li>
                        </ul>

                        <div style={{
                            background: 'rgba(59, 130, 246, 0.1)',
                            border: '1px solid var(--primary)',
                            borderRadius: '8px',
                            padding: '1rem',
                            marginTop: '1.5rem',
                        }}>
                            <p style={{ fontSize: '0.9rem', fontStyle: 'italic' }}>
                                💡 This demonstrates <strong>Orchestro-aligned decision intelligence</strong> -
                                where AI decisions are transparent, explainable, and aligned with human values.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Submitted Packages */}
                <div className={styles.packagesSection}>
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>
                            <Package size={24} />
                            Analyzed Packages ({packages.length})
                        </h2>
                        {packages.length > 0 && (
                            <button className={styles.resetBtn} onClick={handleReset}>
                                <RotateCcw size={16} />
                                Reset All
                            </button>
                        )}
                    </div>

                    {packages.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>
                                <Package size={64} />
                            </div>
                            <p>No packages submitted yet. Add your first package above!</p>
                        </div>
                    ) : (
                        <div className={styles.packageGrid}>
                            <AnimatePresence>
                                {packages.map((pkg, index) => (
                                    <motion.div
                                        key={pkg.id}
                                        className={styles.packageCard}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <div className={styles.packageHeader}>
                                            <div style={{ flex: 1 }}>
                                                <h3 className={styles.packageName}>{pkg.productName}</h3>
                                                <span className={`${styles.priorityBadge} ${getPriorityClass(pkg.priority)}`}>
                                                    {pkg.priority}
                                                </span>
                                            </div>
                                            <div className={styles.cardActions}>
                                                <button
                                                    className={styles.actionBtn}
                                                    onClick={() => handleArchive(pkg)}
                                                    title="Archive"
                                                >
                                                    <Archive size={16} />
                                                </button>
                                                <button
                                                    className={styles.actionBtn}
                                                    onClick={() => handleDelete(pkg.id)}
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className={styles.packageInfo}>
                                            <div className={styles.infoRow}>
                                                <Package size={16} />
                                                <strong>Domain:</strong> {pkg.domain}
                                            </div>
                                            <div className={styles.infoRow}>
                                                <MapPin size={16} />
                                                <strong>Destination:</strong> {pkg.location}
                                            </div>
                                        </div>

                                        <div className={styles.scoreSection}>
                                            <div>
                                                <div className={styles.scoreLabel}>EIPS (Ethical Score)</div>
                                                <div className={styles.scoreValue}>{pkg.ethicalScore}</div>
                                            </div>
                                            <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                <div>Archetype:</div>
                                                <div style={{ color: 'var(--primary)', fontWeight: 600 }}>{pkg.topArchetype}</div>
                                            </div>
                                        </div>

                                        <div className={styles.explanation}>
                                            <strong>Analysis:</strong> {pkg.explanation}
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>

            {packages.length > 0 && (
                <motion.button
                    className={`btn ${styles.nextBtn}`}
                    onClick={handleNext}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    Continue to Carrier View
                    <ArrowRight size={20} />
                </motion.button>
            )}
        </div>
    );
}
