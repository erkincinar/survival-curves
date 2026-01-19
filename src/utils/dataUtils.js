const COLUMN_MAPPINGS = {
    time: ['time', 'duration', 'follow_up', 'takip_suresi', 'time_interval', 'sure', 'os', 'pfs', 'süre', 'ay', 'month', 'days', 'gun'],
    status: ['status', 'event', 'death', 'olum', 'outcome', 'son_durum', 'yasiyor_olu', 'durum', 'ex', 'dead'],
    group: ['group', 'grup', 'arm', 'kol', 'treatment', 'tedavi', 'cohort', 'senaryo']
};

/**
 * Normalizes dataset keys based on known synonyms (English/Turkish).
 * @param {Array} rawData - Array of objects from Excel/CSV
 * @returns {Array} - Array with normalized keys (time, status, group)
 */
export const normalizeDataset = (rawData) => {
    if (!rawData || rawData.length === 0) return [];

    // Identify which key in the first row maps to our standard keys
    const firstRow = rawData[0];
    const keys = Object.keys(firstRow);

    const keyMap = {}; // originalKey -> standardKey

    keys.forEach(originalKey => {
        const lowerKey = originalKey.toLowerCase().trim().replace(/_/g, ' '); // simple normalization for matching

        // Check Time
        if (COLUMN_MAPPINGS.time.some(syn => lowerKey.includes(syn))) {
            if (!keyMap.time) keyMap[originalKey] = 'time'; // First match wins
        }
        // Check Status
        else if (COLUMN_MAPPINGS.status.some(syn => lowerKey.includes(syn))) {
            if (!keyMap.status) keyMap[originalKey] = 'status';
        }
        // Check Group
        else if (COLUMN_MAPPINGS.group.some(syn => lowerKey.includes(syn))) {
            if (!keyMap.group) keyMap[originalKey] = 'group';
        }
    });

    return rawData.map(row => {
        const newRow = {};
        // Copy mapped values
        Object.keys(keyMap).forEach(origKey => {
            newRow[keyMap[origKey]] = row[origKey];
        });
        // Keep other values just in case? For now, we only need these 3.
        return newRow;
    });
};

/**
 * Validates and cleans the input data for survival analysis.
 * @param {Array} rawData - The raw data array from manual input or file upload.
 * @returns {Array} - The cleaned and validated data.
 */
export const validateData = (rawData) => {
    return rawData
        .map(row => {
            // 1. Parse Time
            let time = parseFloat(row.time);

            // 2. Parse Status
            // Acceptable values: 0, 1, '0', '1', 'Alive', 'Dead', 'Olum', 'Yasiyor' etc
            let status = row.status;
            let finalStatus = null;

            if (status !== undefined && status !== null) {
                if (typeof status === 'number') {
                    finalStatus = (status === 1 || status === 0) ? status : null;
                } else {
                    const s = String(status).toLowerCase().trim();
                    if (['1', 'dead', 'died', 'death', 'event', 'olum', 'ölüm', 'ex', 'evet'].includes(s)) {
                        finalStatus = 1;
                    } else if (['0', 'alive', 'live', 'living', 'censored', 'yasiyor', 'yaşıyor', 'hayir', 'hayır'].includes(s)) {
                        finalStatus = 0;
                    }
                }
            }

            // 3. Parse Group
            const group = (row.group === undefined || row.group === null || String(row.group).trim() === '')
                ? 'All'
                : String(row.group).trim();

            return { time, status: finalStatus, group };
        })
        .filter(row => {
            // Filtering rules:
            // - Time must be a valid number and >= 0
            // - Status must be exactly 0 or 1
            const validTime = !isNaN(row.time) && row.time >= 0;
            const validStatus = row.status === 0 || row.status === 1;
            return validTime && validStatus;
        });
};

/**
 * Groups data by the 'group' column.
 * @param {Array} data 
 * @returns {Object} - Keys are group names, values are arrays of rows.
 */
export const stratifyData = (data) => {
    const groups = {};
    data.forEach(row => {
        if (!groups[row.group]) {
            groups[row.group] = [];
        }
        groups[row.group].push(row);
    });
    return groups;
};
