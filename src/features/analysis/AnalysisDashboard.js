import React, { useState, useMemo } from 'react';
import htm from 'htm';
import { validateData, stratifyData } from '../../utils/dataUtils.js';
import { calculateKaplanMeier } from '../analysis/kaplanMeier.js';
import { calculateLogRank } from '../analysis/logRank.js';
import KaplanMeierChart from '../chart/KaplanMeierChart.js';
import RiskTable from '../chart/RiskTable.js';

const html = htm.bind(React.createElement);

const AnalysisDashboard = ({ rawData, onBack }) => {
  // 1. Validate & Clean
  const cleanData = useMemo(() => validateData(rawData), [rawData]);

  // 2. Stratify (Group)
  // Check if multiple groups exist
  const groups = useMemo(() => stratifyData(cleanData), [cleanData]);
  const groupNames = Object.keys(groups);
  const isMultiGroup = groupNames.length > 1;

  // Advanced Customization State
  const [axisLabels, setAxisLabels] = useState({ x: 'Time', y: 'Survival Probability' });
  const [groupLabels, setGroupLabels] = useState({}); // Map: originalName -> newName
  const [pValuePosition, setPValuePosition] = useState({ show: false, x: 70, y: 10 }); // x, y in %
  const [selectedGroups, setSelectedGroups] = useState(new Set(groupNames)); // Which groups to analyze

  // State for Chart Customization
  const [showCensor, setShowCensor] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showCI, setShowCI] = useState(false);
  const [fontSize, setFontSize] = useState(12);
  const [customColors, setCustomColors] = useState({});

  // Style Controls
  const [fontFamily, setFontFamily] = useState('system-ui, sans-serif');
  const [strokeWidth, setStrokeWidth] = useState(2.5);
  // Per-group line styles
  const [groupLineStyles, setGroupLineStyles] = useState({});

  // Initialize defaults
  useMemo(() => {
    // Labels
    if (Object.keys(groupLabels).length === 0) {
      const initialLabels = {};
      groupNames.forEach(g => initialLabels[g] = g);
      setGroupLabels(initialLabels);
    }
    // Selection (default all)
    if (selectedGroups.size === 0 && groupNames.length > 0) {
      setSelectedGroups(new Set(groupNames));
    }
    // Line styles (default solid)
    if (Object.keys(groupLineStyles).length === 0) {
      const styles = {};
      groupNames.forEach(g => styles[g] = 'solid');
      setGroupLineStyles(styles);
    }
  }, [groupNames]);

  // Filter groups for analysis
  const filteredGroups = useMemo(() => {
    const filtered = {};
    groupNames.forEach(g => {
      if (selectedGroups.has(g)) {
        filtered[g] = groups[g];
      }
    });
    return filtered;
  }, [groups, groupNames, selectedGroups]);
  const activeGroupNames = Object.keys(filteredGroups);
  const isActiveMultiGroup = activeGroupNames.length > 1;

  // 3. Run Analysis (KM for each active group)
  const kmResults = useMemo(() => {
    const results = {};
    activeGroupNames.forEach(g => {
      results[g] = calculateKaplanMeier(filteredGroups[g]);
    });
    return results;
  }, [filteredGroups, activeGroupNames]);

  // 4. Run Log-Rank Test (if multi-group)
  const logRankResult = useMemo(() => {
    if (isActiveMultiGroup) {
      return calculateLogRank(filteredGroups);
    }
    return null;
  }, [filteredGroups, isActiveMultiGroup]);


  const handleGroupLabelChange = (originalName, newName) => {
    setGroupLabels(prev => ({ ...prev, [originalName]: newName }));
  };

  // Helper to update color
  const handleColorChange = (group, color) => {
    setCustomColors(prev => ({ ...prev, [group]: color }));
  };

  const handleLineStyleChange = (group, style) => {
    setGroupLineStyles(prev => ({ ...prev, [group]: style }));
  };

  const toggleGroupSelection = (group) => {
    const newSet = new Set(selectedGroups);
    if (newSet.has(group)) {
      newSet.delete(group);
    } else {
      newSet.add(group);
    }
    setSelectedGroups(newSet);
  };

  // Export Settings
  const [exportScale, setExportScale] = useState(2); // 1x, 2x, 4x

  const handleExport = (format) => {
    const svgEl = document.getElementById('km-chart-svg');
    if (svgEl) {
      import('../../utils/exportUtils.js').then(({ exportChart }) => {
        exportChart(svgEl, 'survival-curve', format, exportScale);
      });
    }
  };

  // Prepare P-Value text
  const pValueText = (isActiveMultiGroup && logRankResult && pValuePosition.show)
    ? `Log-Rank P = ${logRankResult.pValue.toFixed(4)}`
    : null;

  return html`
    <div>
      <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <button 
          onClick=${onBack}
          style=${{ background: 'transparent', border: '1px solid var(--color-border)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}
        >
          ← Back to Data
        </button>
        <div style=${{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
             <label style=${{ fontSize: '0.875rem', marginRight: '0.5rem' }}>
                Resolution: 
                <select value=${exportScale} onChange=${(e) => setExportScale(parseInt(e.target.value))} style=${{ marginLeft: '0.5rem', padding: '0.25rem' }}>
                    <option value="1">1x (Screen)</option>
                    <option value="2">2x (High Res)</option>
                    <option value="4">4x (Print/300DPI)</option>
                </select>
             </label>
             <button 
                onClick=${() => handleExport('png')} 
                style=${{ background: 'white', border: '1px solid var(--color-border)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}
            >
                Export PNG
            </button>
            <button 
                onClick=${() => handleExport('svg')} 
                style=${{ background: 'white', border: '1px solid var(--color-border)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}
            >
                Export SVG
            </button>
        </div>
      </div>

      <div style=${{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '2rem' }}>
        
        <!-- Left: Chart & Table -->
        <div>
          <${KaplanMeierChart} 
            data=${kmResults} 
            width=${800} 
            height=${500} 
            showCensor=${showCensor}
            showGrid=${showGrid}
            showCI=${showCI}
            customColors=${customColors}
            fontSize=${fontSize}
            chartId="km-chart-svg"
            axisLabels=${axisLabels}
            groupLabels=${groupLabels}
            pValueText=${pValueText}
            pValuePosition=${pValuePosition}
            fontFamily=${fontFamily}
            groupLineStyles=${groupLineStyles}
            strokeWidth=${strokeWidth}
          />
          <div style=${{ marginTop: '2rem' }}>
            <${RiskTable} data=${filteredGroups} width=${800} />
          </div>
        </div>

        <!-- Right: Stats & Controls -->
        <div>
           <!-- Controls -->
           <div style=${{ background: 'white', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--color-border)', marginBottom: '1rem' }}>
              <h3 style=${{ marginTop: '0', fontSize: '1.1rem' }}>Plot Settings</h3>
              
              <div style=${{ marginBottom: '1rem' }}>
                <label style=${{ display: 'block', marginBottom: '0.5rem' }}>
                    <input type="checkbox" checked=${showCensor} onChange=${(e) => setShowCensor(e.target.checked)} /> 
                    <span style=${{ marginLeft: '0.5rem' }}>Show Censoring Marks</span>
                </label>
                <label style=${{ display: 'block', marginBottom: '0.5rem' }}>
                    <input type="checkbox" checked=${showGrid} onChange=${(e) => setShowGrid(e.target.checked)} /> 
                    <span style=${{ marginLeft: '0.5rem' }}>Show Grid</span>
                </label>
                <label style=${{ display: 'block', marginBottom: '0.5rem' }}>
                    <input type="checkbox" checked=${showCI} onChange=${(e) => setShowCI(e.target.checked)} /> 
                    <span style=${{ marginLeft: '0.5rem' }}>Show 95% CI</span>
                </label>
                 <label style=${{ display: 'block' }}>
                    <input type="checkbox" checked=${pValuePosition.show} onChange=${(e) => setPValuePosition(prev => ({ ...prev, show: e.target.checked }))} disabled=${!isActiveMultiGroup} /> 
                    <span style=${{ marginLeft: '0.5rem', color: !isActiveMultiGroup ? 'gray' : 'inherit' }}>Show P-Value on Graph</span>
                  </label>
              </div>

              <hr style=${{ margin: '1rem 0', border: '0', borderTop: '1px solid #eee' }} />

              <div style=${{ marginBottom: '1rem' }}>
                  <div style=${{ marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>Chart Styling</div>
                  
                  <label style=${{ display: 'block', marginBottom: '0.5rem' }}>
                    <span style=${{ fontSize: '0.875rem' }}>Font Family</span>
                    <select 
                        value=${fontFamily} 
                        onChange=${(e) => setFontFamily(e.target.value)}
                        style=${{ width: '100%', marginTop: '0.25rem' }}
                    >
                        <option value="system-ui, sans-serif">System UI (Sans)</option>
                        <option value="'Times New Roman', serif">Times New Roman (Serif)</option>
                        <option value="'Courier New', monospace">Courier New (Mono)</option>
                        <option value="'Arial', sans-serif">Arial</option>
                    </select>
                  </label>

                   <label style=${{ display: 'block' }}>
                      <span style=${{ fontSize: '0.875rem' }}>Line Width: ${strokeWidth}px</span>
                      <input type="range" min="1" max="5" step="0.5" value=${strokeWidth} onInput=${(e) => setStrokeWidth(parseFloat(e.target.value))} style=${{ width: '100%' }} />
                   </label>
              </div>

              <hr style=${{ margin: '1rem 0', border: '0', borderTop: '1px solid #eee' }} />
              
              <!-- Axes Labels -->
              <div style=${{ marginBottom: '1rem' }}>
                  <div style=${{ marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>Axis Titles</div>
                  <input 
                    type="text" 
                    value=${axisLabels.x} 
                    onInput=${(e) => setAxisLabels(prev => ({ ...prev, x: e.target.value }))}
                    placeholder="X Axis Title"
                    style=${{ width: '100%', marginBottom: '0.5rem', padding: '0.25rem', fontSize: '0.875rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                  />
                  <input 
                    type="text" 
                    value=${axisLabels.y} 
                    onInput=${(e) => setAxisLabels(prev => ({ ...prev, y: e.target.value }))}
                    placeholder="Y Axis Title"
                    style=${{ width: '100%', padding: '0.25rem', fontSize: '0.875rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                  />
              </div>

              <!-- P-Value Position -->
              ${pValuePosition.show && html`
                  <div style=${{ marginBottom: '1rem' }}>
                      <div style=${{ marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>P-Value Position (%)</div>
                      <div style=${{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem' }}>
                          <label>X: <input type="number" min="0" max="100" value=${pValuePosition.x} onInput=${(e) => setPValuePosition(prev => ({ ...prev, x: parseInt(e.target.value) }))} style=${{ width: '50px' }} /></label>
                          <label>Y: <input type="number" min="0" max="100" value=${pValuePosition.y} onInput=${(e) => setPValuePosition(prev => ({ ...prev, y: parseInt(e.target.value) }))} style=${{ width: '50px' }} /></label>
                      </div>
                  </div>
              `}

              <hr style=${{ margin: '1rem 0', border: '0', borderTop: '1px solid #eee' }} />

              <label style=${{ display: 'block', marginBottom: '1rem' }}>
                  <div style=${{ marginBottom: '0.5rem', fontSize: '0.875rem' }}>Font Size: ${fontSize}px</div>
                  <input type="range" min="10" max="24" step="1" value=${fontSize} onInput=${(e) => setFontSize(parseInt(e.target.value))} style=${{ width: '100%' }} />
              </label>
              
              <!-- Groups: Filter, Color, Style & Rename -->
              <div style=${{ marginTop: '1rem' }}>
                  <div style=${{ marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>Group Management</div>
                  ${groupNames.map(g => html`
                      <div key=${g} style=${{ border: '1px solid #eee', padding: '0.5rem', borderRadius: '4px', marginBottom: '0.5rem', background: selectedGroups.has(g) ? 'white' : '#f9f9f9', opacity: selectedGroups.has(g) ? 1 : 0.6 }}>
                          
                          <div style=${{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem', gap: '0.5rem' }}>
                              <input 
                                type="checkbox" 
                                checked=${selectedGroups.has(g)}
                                onChange=${() => toggleGroupSelection(g)}
                              />
                              <input 
                                type="text" 
                                value=${groupLabels[g] || g} 
                                onInput=${(e) => handleGroupLabelChange(g, e.target.value)}
                                style=${{ flex: 1, fontSize: '0.875rem', padding: '0.25rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                              />
                          </div>

                          ${selectedGroups.has(g) && html`
                            <div style=${{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <input type="color" 
                                    value=${customColors[g] || '#1f77b4'} 
                                    onInput=${(e) => handleColorChange(g, e.target.value)}
                                    style=${{ border: 'none', width: '25px', height: '25px', padding: 0, cursor: 'pointer', flexShrink: 0 }} 
                                />
                                <select 
                                    value=${groupLineStyles[g] || 'solid'} 
                                    onChange=${(e) => handleLineStyleChange(g, e.target.value)}
                                    style=${{ flex: 1, fontSize: '0.75rem', padding: '0.25rem' }}
                                >
                                    <option value="solid">Solid</option>
                                    <option value="dashed">Dashed</option>
                                    <option value="dotted">Dotted</option>
                                </select>
                            </div>
                          `}
                      </div>
                  `)}
              </div>
           </div>

           <!-- Statistics -->
           <div style=${{ background: 'white', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
              <h3 style=${{ marginTop: '0', fontSize: '1.1rem' }}>Statistics</h3>
              
              ${isMultiGroup && logRankResult ? html`
                  <div style=${{ marginBottom: '1rem' }}>
                    <strong>Log-Rank Test</strong>
                    <div style=${{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-primary)' }}>
                      P = ${logRankResult.pValue.toFixed(4)}
                    </div>
                    <div style=${{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                      Chi-Sq = ${logRankResult.statistic.toFixed(2)}, df = ${logRankResult.df}
                    </div>
                  </div>
              ` : html`
                  <p style=${{ color: 'var(--color-text-muted)' }}>
                    Single group analysis. Add more groups to see comparison stats.
                  </p>
              `}
              
              <hr style=${{ border: '0', borderTop: '1px solid var(--color-border)', margin: '1.5rem 0' }} />
              
              <h4 style=${{ margin: '0 0 0.5rem 0' }}>Median Survival</h4>
              <ul style=${{ paddingLeft: '1.25rem', margin: '0' }}>
                ${activeGroupNames.map(g => {
    // Calculate Median: First time where S(t) <= 0.5
    // Note: this is a simple approximation
    const curve = kmResults[g];
    if (!curve) return null; // Should not happen with activeGroupNames, but safety check

    const medianPoint = curve.find(pt => pt.survival <= 0.5);
    const medianText = medianPoint ? medianPoint.time.toFixed(1) : 'Not reached';

    return html`
                     <li key=${g} style=${{ marginBottom: '0.25rem' }}>
                       <strong>${g}:</strong> ${medianText}
                     </li>
                   `;
  })}
              </ul>
           </div>
        </div>
      </div>
    </div>
  `;
};

export default AnalysisDashboard;
