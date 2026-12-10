// Transparent illustrative formula, NOT a trained ML model.
export function estimateEnergy(x) {
    const base = x.trainType === 'freight' ? 25 : 17;
    const speedFactor = 0.82 + Math.pow((x.speed - 80) / 100, 2) * 0.75;
    const loadFactor = 0.82 + (x.load / 100) * 0.36;
    const gradeFactor = 1 + Math.max(x.gradient, 0) * 0.1 + Math.max(-x.gradient, 0) * 0.025;
    return Math.round(
        x.distance *
            base *
            speedFactor *
            loadFactor *
            gradeFactor *
            (1 + x.stops * 0.025) *
            (1 + x.dwell * 0.0015),
    );
}
export function optimizeSchedule(x, maxExtra) {
    const baseEnergy = estimateEnergy(x),
        baseTime = x.distance / x.speed;
    let best = { speed: x.speed, energy: baseEnergy, time: baseTime, extra: 0 };
    for (let f = 0.82; f < 1; f += 0.01) {
        const speed = x.speed * f,
            time = x.distance / speed,
            extra = (time / baseTime - 1) * 100;
        if (extra <= maxExtra) {
            const energy = estimateEnergy({ ...x, speed });
            if (energy < best.energy) best = { speed, energy, time, extra };
        }
    }
    return {
        baseline: { energy: baseEnergy, time: baseTime, speed: x.speed },
        alternative: best,
        saving: Math.max(0, baseEnergy - best.energy),
        savingPct: baseEnergy ? Math.max(0, ((baseEnergy - best.energy) / baseEnergy) * 100) : 0,
    };
}
