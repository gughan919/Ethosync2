// Route optimization utilities for last-mile delivery
// Refined with Ethical-RL Greedy Policy: Prioritizing human impact over pure efficiency.

// Default Warehouse (EthoSync Central Hub) - Fallback
export const WAREHOUSE_LOCATION = {
    lat: 40.7128,
    lng: -74.0060,
    productName: 'WAREHOUSE (Starting Point)',
    location: 'Central Distribution Center',
    ethicalScore: 0,
    priority: 'Standard'
};

// Haversine formula to calculate distance between two coordinates
function calculateDistance(lat1, lon1, lat2, lon2) {
    if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return 999;
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Extracts a potential pincode/locality from the address string
 */
function extractLocality(address) {
    if (!address) return 'Default Zone';
    // Look for 5 or 6 digit numbers (US/Global standard zip formats)
    const pinMatch = address.match(/\b\d{5,6}\b/);
    if (pinMatch) return `Zone-${pinMatch[0]}`;

    // Fallback: use city name or just "Default"
    const parts = address.split(',');
    return parts[0].trim() || 'Default Zone';
}

/**
 * RL-INSPIRED GROUPING POLICY:
 * Groups packages by 'Locality' (Enlarged City/Area radius) and proximity.
 */
export function groupPackages(packages, maxGroupSize = 15) {
    if (!packages || !Array.isArray(packages) || packages.length === 0) {
        return [];
    }

    const validPackages = packages.filter(p => p.coordinates && p.coordinates.lat != null && p.coordinates.lng != null);
    if (validPackages.length === 0) return [];

    const groups = [];
    const remaining = [...validPackages];

    // Radius-based clustering (15km radius for "Enlarged Locality")
    const CLUSTER_RADIUS_KM = 15;

    while (remaining.length > 0) {
        const seed = remaining.shift();
        const currentGroup = [seed];

        // Find all packages within the enlarged area of the seed package
        for (let i = 0; i < remaining.length; i++) {
            const distance = calculateDistance(
                seed.coordinates.lat,
                seed.coordinates.lng,
                remaining[i].coordinates.lat,
                remaining[i].coordinates.lng
            );

            if (distance <= CLUSTER_RADIUS_KM && currentGroup.length < maxGroupSize) {
                currentGroup.push(remaining[i]);
                remaining.splice(i, 1);
                i--; // Adjust index after splice
            }
        }

        // Sort by Ethical Priority within this enlarged locality group
        currentGroup.sort((a, b) => (b.ethicalScore || 0) - (a.ethicalScore || 0));
        groups.push(currentGroup);
    }

    return groups;
}

/**
 * ETHICAL-RL ROUTE OPTIMIZATION:
 * Optimizes the delivery sequence within a group starting from a HUB.
 * Uses a Balanced RL-Greedy Policy to handle Ethics vs. Efficiency trade-offs.
 */
export function optimizeRouteOrder(packages, warehouse = WAREHOUSE_LOCATION) {
    if (!packages || !Array.isArray(packages) || packages.length === 0) return [];
    if (packages.length === 1) return packages;

    const optimized = [];
    const remaining = [...packages];

    let currentPoint = warehouse;

    while (remaining.length > 0) {
        let bestCandidate = null;
        let maxReward = -Infinity;
        let bestIndex = -1;

        remaining.forEach((pkg, index) => {
            if (!pkg.coordinates) return;

            const startLat = currentPoint.lat != null ? currentPoint.lat : currentPoint.coordinates.lat;
            const startLng = currentPoint.lng != null ? currentPoint.lng : currentPoint.coordinates.lng;

            const distance = calculateDistance(
                startLat,
                startLng,
                pkg.coordinates.lat,
                pkg.coordinates.lng
            );

            /**
             * RL REWARD FUNCTION (Balanced Intelligence):
             * Goal: Deliver critical items ASAP, but don't backtrack or bypass items 
             * that are physically "along the way."
             */

            // 1. Efficiency Component (Inverse distance)
            // Increased weight on distance to satisfy "along the way" trade-off
            const operationalReward = 20 / (distance + 0.5);

            // 2. Ethical Component (EIPS Pull)
            // Provides a strong pull but won't force a 10km bypass for a 1km stop
            const ethicalPull = ((pkg.ethicalScore || 0) / 100) * 8;

            // 3. Final Multi-Objective Reward
            const reward = operationalReward + ethicalPull;

            if (reward > maxReward) {
                maxReward = reward;
                bestCandidate = pkg;
                bestIndex = index;
            }
        });

        if (bestCandidate) {
            optimized.push(bestCandidate);
            currentPoint = bestCandidate;
            remaining.splice(bestIndex, 1);
        } else {
            optimized.push(...remaining);
            break;
        }
    }

    return optimized;
}

// Calculate total route distance including Warehouse start
export function calculateRouteDistance(packages, warehouse = WAREHOUSE_LOCATION) {
    if (!packages || !Array.isArray(packages) || packages.length === 0) return 0;

    let totalDistance = 0;
    const startLat = warehouse.lat != null ? warehouse.lat : warehouse.coordinates.lat;
    const startLng = warehouse.lng != null ? warehouse.lng : warehouse.coordinates.lng;

    // From Hub to First Stop
    if (packages[0]?.coordinates) {
        totalDistance += calculateDistance(
            startLat,
            startLng,
            packages[0].coordinates.lat,
            packages[0].coordinates.lng
        );
    }

    // Stop-to-stop
    for (let i = 0; i < packages.length - 1; i++) {
        if (packages[i]?.coordinates && packages[i + 1]?.coordinates) {
            totalDistance += calculateDistance(
                packages[i].coordinates.lat,
                packages[i].coordinates.lng,
                packages[i + 1].coordinates.lat,
                packages[i + 1].coordinates.lng
            );
        }
    }

    return totalDistance;
}

export function calculateMetrics(packages, groups, warehouse = WAREHOUSE_LOCATION) {
    if (!packages || packages.length === 0) return null;

    const beforeTrips = packages.length;
    const afterTrips = groups.length;

    const afterDistance = groups.reduce((sum, group) => {
        return sum + calculateRouteDistance(group, warehouse);
    }, 0);

    const startLat = warehouse.lat != null ? warehouse.lat : warehouse.coordinates.lat;
    const startLng = warehouse.lng != null ? warehouse.lng : warehouse.coordinates.lng;

    const beforeDistance = packages.reduce((sum, pkg) => {
        if (!pkg.coordinates) return sum;
        return sum + (calculateDistance(startLat, startLng, pkg.coordinates.lat, pkg.coordinates.lng) * 2);
    }, 0);

    const criticalPackages = packages.filter(p => p.priority === 'Critical' || (p.ethicalScore >= 80));

    const criticalAccelerated = groups.reduce((count, group) => {
        return count + group.slice(0, 2).filter(p => p.priority === 'Critical' || (p.ethicalScore >= 80)).length;
    }, 0);

    return {
        tripsReduced: Math.max(0, beforeTrips - afterTrips),
        distanceReduced: Math.max(0, beforeDistance - afterDistance),
        distanceReductionPercent: beforeDistance > 0
            ? ((beforeDistance - afterDistance) / beforeDistance * 100).toFixed(1)
            : 0,
        criticalAccelerated,
        totalCritical: criticalPackages.length,
    };
}

const partnerNames = [
    'EthoSync Prime',
    'Mercy Miles',
    'Guardian Logistics',
    'Unity Transport',
    'Compassion Carrier',
    'Direct Care Fleet',
    'Priority One',
    'Civic Delivery',
];

export function assignPartner(groupIndex) {
    return partnerNames[groupIndex % partnerNames.length];
}

const routeColors = [
    '#3b82f6', // Blue
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#8b5cf6', // Violet
    '#ec4899', // Pink
    '#14b8a6', // Teal
    '#f97316', // Orange
    '#6366f1', // Indigo
    '#ef4444', // Red
];

export function getRouteColor(groupIndex) {
    return routeColors[groupIndex % routeColors.length];
}
