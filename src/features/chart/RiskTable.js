import React from 'react';
import htm from 'htm';
import * as d3 from 'd3';

const html = htm.bind(React.createElement);

const RiskTable = ({
  data, // Grouped data object or array
  timePoints, // Optional: specific time points to show in table
  width = 800
}) => {
  // Normalize data
  const isGrouped = !Array.isArray(data);
  const groups = isGrouped ? data : { 'All': data };
  const groupNames = Object.keys(groups);

  // Use D3 scheme for consistency (must match Chart)
  const colorScale = d3.scaleOrdinal(d3.schemeCategory10).domain(groupNames);

  // If no timePoints provided, generate some based on max time
  const maxTime = Math.max(...Object.values(groups).flat().map(d => d.time));
  const tableTimes = timePoints || d3.ticks(0, maxTime, 10);

  // Calculate Number at Risk for each group at each time point
  const atRiskData = groupNames.map(group => {
    const groupRows = groups[group]; // Raw data rows

    // Sort logic same as KM: At time t, who is at risk?
    // Risk set at time t includes everyone with time >= t
    const risks = tableTimes.map(t => {
      return groupRows.filter(row => row.time >= t).length;
    });

    return { group, risks };
  });

  return html`
    <div style=${{ width: `${width}px`, margin: '1rem auto', overflowX: 'auto' }}>
      <table style=${{ width: '100%', borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums' }}>
        <thead>
          <tr style=${{ borderBottom: '1px solid var(--color-border)' }}>
            <th style=${{ textAlign: 'left', padding: '0.5rem', color: 'var(--color-text-muted)', fontWeight: '500' }}>Group</th>
            ${tableTimes.map(t => html`
              <th key=${t} style=${{ textAlign: 'center', padding: '0.5rem', color: 'var(--color-text-muted)', fontWeight: '500' }}>
                T${t}
              </th>
            `)}
          </tr>
        </thead>
        <tbody>
          ${atRiskData.map((row) => html`
            <tr key=${row.group}>
              <td style=${{ padding: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style=${{ width: '10px', height: '10px', display: 'inline-block', background: colorScale(row.group), borderRadius: '2px' }}></span>
                <span style=${{ fontWeight: '500' }}>${row.group}</span>
              </td>
              ${row.risks.map((n, i) => html`
                <td key=${i} style=${{ textAlign: 'center', padding: '0.5rem' }}>${n}</td>
              `)}
            </tr>
          `)}
        </tbody>
      </table>
    </div>
  `;
};

export default RiskTable;
