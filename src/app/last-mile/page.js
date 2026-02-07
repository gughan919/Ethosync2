'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Truck, Package, TrendingDown, Clock, Zap, BarChart3, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { GoogleMap, LoadScript, Marker, DirectionsService, DirectionsRenderer } from '@react-google-maps/api';
import {
    groupPackages,
    optimizeRouteOrder,
    calculateMetrics,
    assignPartner,
    getRouteColor,
    calculateRouteDistance,
    WAREHOUSE_LOCATION
} from '@/utils/routeOptimization';
import styles from './page.module.css';

const mapContainerStyle = {
    width: '100%',
    height: '100%',
};

const libraries = ['places'];

export default function LastMilePage() {
    const router = useRouter();
    const [packages, setPackages] = useState([]);
    const [ethicalMode, setEthicalMode] = useState(true);
    const [groups, setGroups] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [warehouse, setWarehouse] = useState(WAREHOUSE_LOCATION);
    const [mapCenter, setMapCenter] = useState(WAREHOUSE_LOCATION);
    const [metrics, setMetrics] = useState(null);
    const [directionsResults, setDirectionsResults] = useState({});

    useEffect(() => {
        // 1. Initial State Load
        const storedPackages = localStorage.getItem('packages');
        const storedWarehouse = localStorage.getItem('warehouse_location');

        let initialWarehouse = WAREHOUSE_LOCATION;
        if (storedWarehouse) {
            try {
                initialWarehouse = JSON.parse(storedWarehouse);
                setWarehouse(initialWarehouse);
                setMapCenter(initialWarehouse);
            } catch (e) {
                console.error('Error parsing stored warehouse');
            }
        }

        if (storedPackages) {
            const pkgs = JSON.parse(storedPackages);
            setPackages(pkgs);
            performGrouping(pkgs, ethicalMode, initialWarehouse);
        } else {
            router.push('/shipper');
        }

        // 2. Refresh Location from Device (GPS)
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const gpsLoc = {
                        ...WAREHOUSE_LOCATION,
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        location: 'Detected Device Location (Hub)',
                        isGPS: true
                    };

                    // Update state
                    setWarehouse(gpsLoc);
                    setMapCenter(gpsLoc);

                    // Persist for app-wide use
                    localStorage.setItem('warehouse_location', JSON.stringify(gpsLoc));

                    // Trigger re-grouping immediately with high-accuracy GPS
                    if (storedPackages) {
                        performGrouping(JSON.parse(storedPackages), ethicalMode, gpsLoc);
                    }
                },
                (error) => {
                    console.log('GPS Access Denied/Failed, using stored or default hub.');
                },
                { enableHighAccuracy: true }
            );
        }
    }, [router]);

    // Update groups when toggle or warehouse changes
    useEffect(() => {
        if (packages.length > 0) {
            performGrouping(packages, ethicalMode, warehouse);
        }
    }, [ethicalMode, warehouse]);

    const performGrouping = (pkgs, ethical, origin) => {
        if (!pkgs || pkgs.length === 0) return;

        if (ethical) {
            const grouped = groupPackages(pkgs);
            const optimizedGroups = grouped.map(group => optimizeRouteOrder(group, origin));
            setGroups(optimizedGroups);

            const calculatedMetrics = calculateMetrics(pkgs, optimizedGroups, origin);
            setMetrics(calculatedMetrics);
            setDirectionsResults({});
        } else {
            const individualGroups = pkgs.map(pkg => [pkg]);
            setGroups(individualGroups);
            setMetrics(null);
            setDirectionsResults({});
        }
    };

    const directionsCallback = (response, groupIndex) => {
        if (response !== null && response.status === 'OK') {
            setDirectionsResults(prev => ({
                ...prev,
                [groupIndex]: response
            }));
        }
    };

    const handleModeToggle = (mode) => {
        setEthicalMode(mode);
        performGrouping(packages, mode);
        setSelectedGroup(null);
    };

    const handleBack = () => {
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

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
        return (
            <div className={styles.pageContainer}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Last-Mile Delivery & Route Optimization</h1>
                </div>
                <div style={{
                    padding: '2rem',
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid #ef4444',
                    borderRadius: '12px',
                    color: '#ef4444',
                    textAlign: 'center',
                }}>
                    <strong>⚠️ Google Maps API Key Missing</strong>
                    <p style={{ marginTop: '1rem' }}>
                        Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your .env.local file to enable map visualization.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.pageContainer}>
            <div className={styles.header}>
                <h1 className={styles.title}>Last-Mile Delivery & Route Optimization</h1>
                <p className={styles.subtitle}>
                    Optimize delivery by ethics + distance, group intelligently, assign partners
                </p>
            </div>

            {/* Ethical Mode Toggle */}
            <div className={styles.modeToggle}>
                <button
                    className={`${styles.modeBtn} ${!ethicalMode ? styles.active : ''}`}
                    onClick={() => handleModeToggle(false)}
                >
                    Traditional FIFO
                </button>
                <button
                    className={`${styles.modeBtn} ${ethicalMode ? styles.active : ''}`}
                    onClick={() => handleModeToggle(true)}
                >
                    🧠 Ethical Mode
                </button>
            </div>

            {/* Metrics Panel */}
            {ethicalMode && metrics && (
                <motion.div
                    className={styles.metricsPanel}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h3 className={styles.metricsTitle}>
                        <BarChart3 size={20} />
                        Before vs After Optimization
                    </h3>
                    <div className={styles.metricsGrid}>
                        <div className={styles.metricCard}>
                            <TrendingDown size={24} className={styles.metricIcon} />
                            <div className={styles.metricValue}>{metrics.tripsReduced}</div>
                            <div className={styles.metricLabel}>Trips Reduced</div>
                        </div>
                        <div className={styles.metricCard}>
                            <Clock size={24} className={styles.metricIcon} />
                            <div className={styles.metricValue}>{metrics.distanceReduced.toFixed(1)} km</div>
                            <div className={styles.metricLabel}>Distance Saved</div>
                        </div>
                        <div className={styles.metricCard}>
                            <Zap size={24} className={styles.metricIcon} />
                            <div className={styles.metricValue}>{metrics.criticalAccelerated}/{metrics.totalCritical}</div>
                            <div className={styles.metricLabel}>Critical Accelerated</div>
                        </div>
                    </div>
                </motion.div>
            )}

            <div className={styles.contentGrid}>
                {/* Orders List */}
                <div className={styles.ordersSection}>
                    <h2 className={styles.sectionTitle}>
                        <Package size={24} />
                        Delivery Groups ({groups.length})
                    </h2>

                    <div className={styles.groupsList}>
                        {groups.map((group, groupIndex) => {
                            const partner = assignPartner(groupIndex);
                            const color = getRouteColor(groupIndex);
                            const distance = calculateRouteDistance(group);
                            const isSelected = selectedGroup === groupIndex;

                            return (
                                <motion.div
                                    key={groupIndex}
                                    className={`${styles.groupCard} ${isSelected ? styles.selected : ''}`}
                                    onClick={() => setSelectedGroup(groupIndex)}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: groupIndex * 0.1 }}
                                    style={{ borderLeft: `4px solid ${color}` }}
                                >
                                    <div className={styles.groupHeader}>
                                        <div>
                                            <div className={styles.groupTitle}>
                                                <Truck size={18} />
                                                Route {groupIndex + 1}
                                            </div>
                                            <div className={styles.partnerName}>{partner}</div>
                                        </div>
                                        <div className={styles.groupBadge} style={{ background: color }}>
                                            {group.length} stops
                                        </div>
                                    </div>

                                    {distance > 0 && (
                                        <div className={styles.distanceInfo}>
                                            <MapPin size={14} />
                                            {distance.toFixed(1)} km total
                                        </div>
                                    )}

                                    <div className={styles.packagesList}>
                                        {group.map((pkg, pkgIndex) => (
                                            <div key={pkg.id} className={styles.packageItem}>
                                                <span className={styles.stopNumber}>{pkgIndex + 1}</span>
                                                <div className={styles.packageDetails}>
                                                    <div className={styles.packageName}>{pkg.productName}</div>
                                                    <div className={styles.packageLocation}>{pkg.location}</div>
                                                </div>
                                                <span className={`${styles.priorityBadge} ${getPriorityClass(pkg.priority)}`}>
                                                    {pkg.priority}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Map Visualization */}
                <div className={styles.mapSection}>
                    <h2 className={styles.sectionTitle}>
                        <MapPin size={24} />
                        Route Visualization
                    </h2>

                    <div className={styles.mapContainer}>
                        <LoadScript googleMapsApiKey={apiKey} libraries={libraries}>
                            <GoogleMap
                                mapContainerStyle={mapContainerStyle}
                                center={mapCenter}
                                zoom={11}
                                options={{
                                    styles: [
                                        {
                                            elementType: 'geometry',
                                            stylers: [{ color: '#1e293b' }],
                                        },
                                        {
                                            elementType: 'labels.text.stroke',
                                            stylers: [{ color: '#0f172a' }],
                                        },
                                        {
                                            elementType: 'labels.text.fill',
                                            stylers: [{ color: '#94a3b8' }],
                                        },
                                        {
                                            featureType: 'road',
                                            elementType: 'geometry',
                                            stylers: [{ color: '#334155' }],
                                        },
                                        {
                                            featureType: 'water',
                                            elementType: 'geometry',
                                            stylers: [{ color: '#0f172a' }],
                                        },
                                    ],
                                }}
                            >
                                {groups.map((group, groupIndex) => {
                                    const color = getRouteColor(groupIndex);
                                    const isHighlighted = selectedGroup === null || selectedGroup === groupIndex;

                                    const waypoints = group.map(pkg => ({
                                        location: { lat: pkg.coordinates.lat, lng: pkg.coordinates.lng },
                                        stopover: true
                                    }));

                                    return (
                                        <div key={groupIndex}>
                                            {/* Directions Logic */}
                                            {isHighlighted && !directionsResults[groupIndex] && (
                                                <DirectionsService
                                                    options={{
                                                        destination: waypoints[waypoints.length - 1].location,
                                                        origin: { lat: warehouse.lat, lng: warehouse.lng },
                                                        waypoints: waypoints.slice(0, -1),
                                                        travelMode: 'DRIVING',
                                                    }}
                                                    callback={(res) => directionsCallback(res, groupIndex)}
                                                />
                                            )}

                                            {directionsResults[groupIndex] && (
                                                <DirectionsRenderer
                                                    options={{
                                                        directions: directionsResults[groupIndex],
                                                        suppressMarkers: true,
                                                        polylineOptions: {
                                                            strokeColor: color,
                                                            strokeOpacity: isHighlighted ? 0.9 : 0.2,
                                                            strokeWeight: isHighlighted ? 6 : 3,
                                                        }
                                                    }}
                                                />
                                            )}

                                            {/* Warehouse Marker (only once) */}
                                            {groupIndex === 0 && (
                                                <Marker
                                                    position={{ lat: warehouse.lat, lng: warehouse.lng }}
                                                    label={{
                                                        text: '🏠 HUB',
                                                        color: '#ffffff',
                                                        fontSize: '12px',
                                                        fontWeight: 'bold',
                                                        className: styles.warehouseLabel
                                                    }}
                                                    icon={{
                                                        path: window.google?.maps?.SymbolPath?.FORWARD_CLOSED_ARROW,
                                                        fillColor: '#ef4444',
                                                        fillOpacity: 1,
                                                        strokeWeight: 2,
                                                        scale: 8,
                                                    }}
                                                />
                                            )}

                                            {/* Markers */}
                                            {group.map((pkg, pkgIndex) => (
                                                <Marker
                                                    key={pkg.id}
                                                    position={{
                                                        lat: pkg.coordinates.lat,
                                                        lng: pkg.coordinates.lng,
                                                    }}
                                                    label={{
                                                        text: `${pkgIndex + 1}`,
                                                        color: 'white',
                                                        fontSize: '12px',
                                                        fontWeight: 'bold',
                                                    }}
                                                    icon={{
                                                        path: window.google?.maps?.SymbolPath?.CIRCLE,
                                                        fillColor: color,
                                                        fillOpacity: isHighlighted ? 1 : 0.4,
                                                        strokeColor: 'white',
                                                        strokeWeight: isHighlighted ? 2 : 1,
                                                        scale: isHighlighted ? 12 : 8,
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    );
                                })}
                            </GoogleMap>
                        </LoadScript>
                    </div>

                    {selectedGroup !== null && (
                        <div className={styles.routeInfo}>
                            <strong>Route {selectedGroup + 1} - {assignPartner(selectedGroup)}</strong>
                            <p>{groups[selectedGroup].length} deliveries on this route</p>
                        </div>
                    )}
                </div>
            </div>

            <motion.button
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
                    borderColor: 'var(--border)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '12px 24px',
                    borderRadius: 'var(--radius)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                    gap: '8px'
                }}
            >
                <ArrowLeft size={20} />
                Back to Carrier
            </motion.button>
        </div>
    );
}
