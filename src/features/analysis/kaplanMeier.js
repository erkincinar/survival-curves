/**
 * Calculates Kaplan-Meier estimates for a given dataset.
 * Data must be sorted by time.
 * @param {Array} data - Array of objects { time, status } (status: 1=event, 0=censored)
 * @returns {Array} Array of time points with survival prob, number at risk, etc.
 */
export const calculateKaplanMeier = (data) => {
    // 1. Sort by time ascending. If times are equal, events (status=1) come before censored (status=0) usually?
    // Actually standard KM handles ties: events happen at the time t.
    // Standard practice: If a death and censor happen at same time t, assume death happened slightly before censor
    // to be conservative? Or handle them in the calculation block.
    // We will simply sort by time.
    const sortedData = [...data].sort((a, b) => a.time - b.time);

    const timePoints = [];
    let S_t = 1.0; // Cumulative Survival Probability
    let n = sortedData.length; // Number at risk

    // To handle ties, we group by unique time t
    const uniqueTimes = [...new Set(sortedData.map(d => d.time))];

    let hazardVarianceSum = 0; // Accumulator for Greenwood's formula

    for (const t of uniqueTimes) {
        const atRisk = n;
        // Events at this exact time
        const eventsAtT = sortedData.filter(d => d.time === t && d.status === 1).length;
        // Censored at this exact time
        const censoredAtT = sortedData.filter(d => d.time === t && d.status === 0).length;

        // Total leaving the risk set at this time
        const totalLeaving = eventsAtT + censoredAtT;

        // Kaplan-Meier Formula: S(t) = S(t-1) * (1 - d_i / n_i)
        if (eventsAtT > 0) {
            S_t = S_t * (1 - eventsAtT / n);

            // Greenwood's Formula Term: d_i / (n_i * (n_i - d_i))
            hazardVarianceSum += eventsAtT / (n * (n - eventsAtT));
        }

        // Standard Error (Greenwood's Formula):
        // SE(S(t)) = S(t) * sqrt( sum( d_i / (n_i * (n_i - d_i)) ) )
        const SE = S_t * Math.sqrt(hazardVarianceSum);

        // 95% Confidence Interval: S(t) +/- 1.96 * SE
        // Bound between 0 and 1
        let lowerCI = S_t - 1.96 * SE;
        let upperCI = S_t + 1.96 * SE;
        if (lowerCI < 0) lowerCI = 0;
        if (upperCI > 1) upperCI = 1;

        timePoints.push({
            time: t,
            survival: S_t,
            nAtRisk: atRisk,
            nEvents: eventsAtT,
            nCensored: censoredAtT,
            se: SE,
            lowerCI: lowerCI,
            upperCI: upperCI
        });

        // Update n for next step
        n -= totalLeaving;
    }

    // Ensure we start at t=0, S=1 if not present (optional, but good for plotting)
    if (timePoints.length > 0 && timePoints[0].time > 0) {
        timePoints.unshift({
            time: 0,
            survival: 1.0,
            nAtRisk: data.length,
            nEvents: 0,
            nCensored: 0,
            se: 0,
            lowerCI: 1.0,
            upperCI: 1.0
        });
    } else if (timePoints.length === 0) {
        timePoints.push({ time: 0, survival: 1.0, nAtRisk: 0, nEvents: 0, nCensored: 0, se: 0, lowerCI: 1.0, upperCI: 1.0 });
    }

    return timePoints;
};
