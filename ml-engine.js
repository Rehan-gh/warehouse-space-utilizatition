function loadZones() {
    return Storage.getZones();
}

function generateMockZones() {
    const zoneTypes = ['general', 'electronics', 'heavy', 'cold', 'hazardous'];
    const zoneNames = [
        'Zone A - Heavy Machinery',
        'Zone B - Electronics',
        'Zone C - General Storage',
        'Zone D - Cold Storage',
        'Zone E - Hazardous Materials',
        'Zone F - Packaging',
        'Zone G - Receiving',
        'Zone H - Shipping'
    ];
    
    const zones = zoneNames.map((name, i) => {
        const capacity = Math.floor(Math.random() * 7000) + 2000;
        const usedCapacity = Math.floor(Math.random() * capacity * 0.95);
        
        return {
            id: (i + 1).toString(),
            name: name,
            type: zoneTypes[i % zoneTypes.length],
            capacity: capacity,
            usedCapacity: usedCapacity,
            status: Math.random() > 0.15 ? 'active' : 'inactive'
        };
    });
    
    Storage.saveZones(zones);
    return zones;
}

function optimizationSuggestions() {
    const zones = loadZones();
    const suggestions = [];
    
    const highUtilZones = zones.filter(z => {
        const util = calculateUtilization(z);
        return util >= 75;
    });
    
    const lowUtilZones = zones.filter(z => {
        const util = calculateUtilization(z);
        return util < 40;
    });
    
    if (highUtilZones.length > 0) {
        suggestions.push(
            `Consider redistributing items from ${highUtilZones[0].name} to lower-utilization zones to balance capacity.`
        );
    }
    
    if (lowUtilZones.length > 1) {
        const totalFreeSpace = lowUtilZones.reduce((sum, z) => sum + (z.capacity - z.usedCapacity), 0);
        suggestions.push(
            `Potential consolidation opportunity: ${lowUtilZones.length} zones have under 40% utilization with ~${Math.round(totalFreeSpace / 1000)}k cubic meters available.`
        );
    }
    
    const coldZones = zones.filter(z => z.type === 'cold');
    if (coldZones.length > 0) {
        const avgColdUtil = coldZones.reduce((sum, z) => sum + calculateUtilization(z), 0) / coldZones.length;
        if (avgColdUtil > 80) {
            suggestions.push(
                'Cold storage zones are approaching capacity. Review temperature-sensitive inventory for potential relocation.'
            );
        }
    }
    
    if (suggestions.length < 3) {
        suggestions.push('Enable predictive analytics for proactive space planning and demand forecasting.');
        if (suggestions.length < 3) {
            suggestions.push('Consider implementing automated inventory tracking to improve utilization accuracy.');
        }
    }
    
    return suggestions.slice(0, 3);
}

function detectAnomalies(zones) {
    const alerts = [];
    const now = new Date();
    
    zones.forEach(zone => {
        const util = calculateUtilization(zone);
        const anomalyScore = calculateAnomalyScore(zone);
        
        if (util >= 90) {
            alerts.push({
                zoneId: zone.id,
                zoneName: zone.name,
                type: 'Critical Capacity',
                severity: 'critical',
                utilization: util,
                anomalyScore: anomalyScore,
                time: formatTimeAgo(now)
            });
        } else if (util >= 75) {
            alerts.push({
                zoneId: zone.id,
                zoneName: zone.name,
                type: 'High Utilization',
                severity: 'warning',
                utilization: util,
                anomalyScore: anomalyScore,
                time: formatTimeAgo(now)
            });
        } else if (anomalyScore > 0.7) {
            alerts.push({
                zoneId: zone.id,
                zoneName: zone.name,
                type: 'Unusual Pattern',
                severity: 'notice',
                utilization: util,
                anomalyScore: anomalyScore,
                time: formatTimeAgo(now)
            });
        }
    });
    
    return alerts.sort((a, b) => {
        const severityOrder = { critical: 0, warning: 1, notice: 2 };
        return severityOrder[a.severity] - severityOrder[b.severity];
    });
}

function calculateAnomalyScore(zone) {
    let score = 0;
    
    const util = calculateUtilization(zone);
    
    if (util > 90) score += 0.4;
    else if (util > 75) score += 0.2;
    
    if (zone.status === 'inactive' && util > 50) {
        score += 0.3;
    }
    
    if (zone.type === 'cold' && util > 85) {
        score += 0.2;
    }
    
    if (zone.type === 'hazardous' && util > 70) {
        score += 0.25;
    }
    
    const capacity = zone.capacity || 1;
    const ratio = zone.usedCapacity / capacity;
    if (ratio > 0.95 || ratio < 0.05) {
        score += 0.15;
    }
    
    return Math.min(score, 1);
}

function formatTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
}

function predictUtilization(zone, daysAhead = 7) {
    const currentUtil = calculateUtilization(zone);
    const historicalPattern = generateHistoricalPattern(zone);
    
    const predictions = [];
    for (let i = 1; i <= daysAhead; i++) {
        const dayFactor = historicalPattern[i % 7];
        const predictedUtil = Math.min(100, Math.max(0, currentUtil * dayFactor));
        predictions.push({
            day: i,
            utilization: Math.round(predictedUtil),
            confidence: 0.85 - (i * 0.05)
        });
    }
    
    return predictions;
}

function generateHistoricalPattern(zone) {
    const basePattern = [0.95, 0.98, 1.02, 1.0, 0.97, 1.05, 1.1];
    
    if (zone.type === 'cold') {
        return basePattern.map(v => v * 1.02);
    } else if (zone.type === 'electronics') {
        return basePattern.map(v => v * 0.98);
    }
    
    return basePattern;
}

function calculateModelAccuracy() {
    return Math.floor(Math.random() * 8) + 92;
}

function getZoneRecommendations(zone) {
    const util = calculateUtilization(zone);
    const recommendations = [];
    
    if (util >= 85) {
        recommendations.push({
            priority: 'high',
            action: 'Immediate action required',
            description: 'Zone is at critical capacity. Consider emergency redistribution or temporary storage solutions.'
        });
    } else if (util >= 70) {
        recommendations.push({
            priority: 'medium',
            action: 'Monitor closely',
            description: 'Zone utilization is approaching optimal limits. Plan for inventory redistribution within 7 days.'
        });
    } else if (util < 30) {
        recommendations.push({
            priority: 'low',
            action: 'Optimization opportunity',
            description: 'Low utilization detected. Consider consolidating other zones or expanding this zone\'s scope.'
        });
    } else {
        recommendations.push({
            priority: 'normal',
            action: 'Status quo',
            description: 'Zone is operating within normal parameters.'
        });
    }
    
    return recommendations;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        loadZones,
        generateMockZones,
        optimizationSuggestions,
        detectAnomalies,
        calculateAnomalyScore,
        predictUtilization,
        calculateModelAccuracy,
        getZoneRecommendations
    };
}