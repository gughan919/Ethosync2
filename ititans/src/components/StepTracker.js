'use client';

import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Check, Truck, Package, MapPin } from 'lucide-react';
import styles from './StepTracker.module.css';

const steps = [
    { id: 1, name: 'Shipper', path: '/shipper', icon: Package },
    { id: 2, name: 'Carrier', path: '/carrier', icon: Truck },
    { id: 3, name: 'Last-Mile', path: '/last-mile', icon: MapPin },
];

export default function StepTracker() {
    const pathname = usePathname();
    const router = useRouter();

    // Determine current step index
    let currentStepIndex = 0;
    if (pathname.includes('/carrier')) currentStepIndex = 1;
    if (pathname.includes('/last-mile')) currentStepIndex = 2;

    return (
        <div className={styles.trackerContainer}>
            <div className="container">
                <div className={styles.stepWrapper}>
                    {steps.map((step, index) => {
                        const isActive = index === currentStepIndex;
                        const isCompleted = index < currentStepIndex;
                        const isDisabled = index > currentStepIndex; // Future pages disabled logic
                        const Icon = step.icon;

                        return (
                            <div key={step.id} className={styles.stepItem}>
                                <div
                                    className={`${styles.stepContent} ${isActive ? styles.active : ''} ${isCompleted ? styles.completed : ''} ${isDisabled ? styles.disabled : ''}`}
                                    onClick={() => {
                                        // Check if not disabled (logic: can go back or current, but usually not forward unless completed)
                                        // For this demo, let's allow navigation to completed steps or the current one.
                                        // But user said "Future pages -> disabled".
                                        if (!isDisabled) {
                                            router.push(step.path);
                                        }
                                    }}
                                >
                                    <div className={styles.circle}>
                                        {isCompleted ? (
                                            <Check size={20} />
                                        ) : (
                                            <Icon size={20} />
                                        )}

                                        {isActive && (
                                            <motion.div
                                                layoutId="step-ring"
                                                style={{
                                                    position: 'absolute',
                                                    inset: -4,
                                                    borderRadius: '50%',
                                                    border: '2px solid var(--primary)',
                                                }}
                                                initial={false}
                                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                            />
                                        )}
                                    </div>
                                    <span className={styles.label}>
                                        {step.name}
                                    </span>
                                </div>

                                {/* Connector Line */}
                                {index < steps.length - 1 && (
                                    <div className={styles.connector}>
                                        <motion.div
                                            className={styles.connectorFill}
                                            initial={{ width: "0%" }}
                                            animate={{ width: index < currentStepIndex ? "100%" : "0%" }}
                                            transition={{ duration: 0.5, delay: 0.2 }}
                                        />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
