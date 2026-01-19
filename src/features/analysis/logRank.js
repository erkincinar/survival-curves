import * as jStatModule from 'jstat';
const jStat = jStatModule.default || jStatModule.jStat || jStatModule;

/**
 * Performs the Log-Rank test to compare two or more groups.
 * @param {Object} stratifiedData - Object where keys are group names, values are data arrays.
 * @returns {Object} { pValue, statistic, df }
 */
export const calculateLogRank = (stratifiedData) => {
    const groups = Object.keys(stratifiedData);
    if (groups.length < 2) return null; // Need at least 2 groups to compare

    // 1. Combine all data to find distinct event times
    let allData = [];
    groups.forEach(g => {
        allData = allData.concat(stratifiedData[g]);
    });

    // Filter only for events (status=1) to get event times, but we also need risk sets at those times.
    // Actually, we consider all unique times where *any* event happened in *any* group.
    const eventTimes = [...new Set(allData.filter(d => d.status === 1).map(d => d.time))].sort((a, b) => a - b);

    // 2. For each event time t_i:
    //    Calculate Observed (O_ij) and Expected (E_ij) for each group j

    const O = {}; // Total Observed events per group
    const E = {}; // Total Expected events per group
    groups.forEach(g => { O[g] = 0; E[g] = 0; });

    // Pre-sort group arrays for efficiency? Or just filter every time (slower but simpler)
    // Optimization: Sort all group arrays once
    groups.forEach(g => stratifiedData[g].sort((a, b) => a.time - b.time));

    eventTimes.forEach(t => {
        // Total at risk at time t across ALL groups
        let N_t = 0;
        // Total events at time t across ALL groups
        let D_t = 0;

        const n_ij = {}; // At risk in group j at time t
        const d_ij = {}; // Events in group j at time t

        groups.forEach(g => {
            // At risk: time >= t
            const atRisk = stratifiedData[g].filter(r => r.time >= t);
            n_ij[g] = atRisk.length;
            N_t += n_ij[g];

            // Events: time == t (and status=1)
            const events = stratifiedData[g].filter(r => r.time === t && r.status === 1);
            d_ij[g] = events.length;
            D_t += d_ij[g];
        });

        // If no one at risk, skip (shouldn't happen if t is an event time)
        if (N_t === 0) return;

        // Calculate contribution to E and O
        groups.forEach(g => {
            O[g] += d_ij[g];
            // Expected = D_t * (n_ij / N_t)
            E[g] += D_t * (n_ij[g] / N_t);
        });
    });

    // 3. Calculate Chi-Square Statistic
    // X^2 = sum( (O_j - E_j)^2 / E_j )
    let statistic = 0;
    groups.forEach(g => {
        if (E[g] > 0) {
            statistic += Math.pow(O[g] - E[g], 2) / E[g];
        }
    });

    const df = groups.length - 1;
    // P-Value using Chi-Square distribution with df degrees of freedom
    // jStat.chisquare.cdf(x, df) gives P(X < x). We want P(X > x) = 1 - cdf
    const pValue = 1 - jStat.chisquare.cdf(statistic, df);

    return {
        pValue,
        statistic,
        df,
        details: { O, E } // Return observed/expected for debugging if needed
    };
};
