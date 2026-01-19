import React, { useState } from 'react';
import htm from 'htm';
import DataInput from './features/data/DataInput.js';
import AnalysisDashboard from './features/analysis/AnalysisDashboard.js';

// Initialize htm with React
const html = htm.bind(React.createElement);

const App = () => {
  const [appState, setAppState] = useState('input'); // 'input' | 'analysis'
  const [dataset, setDataset] = useState([]);

  const handleDataReady = (data) => {
    setDataset(data);
    setAppState('analysis');
  };

  const handleBack = () => {
    setAppState('input');
  };

  return html`
    <div style=${{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <header style=${{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 style=${{ fontWeight: '700', fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-text)' }}>
          Survival Analysis & Curves
        </h1>
        <p style=${{ color: 'var(--color-text-muted)' }}>
          Clinical Data Visualization and Analysis Tool
        </p>
      </header>

      <main style=${{ background: 'var(--color-surface)', padding: '2rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)', minHeight: '600px' }}>
        ${appState === 'input'
      ? html`<${DataInput} onDataReady=${handleDataReady} initialData=${dataset} />`
      : html`<${AnalysisDashboard} rawData=${dataset} onBack=${handleBack} />`
    }
      </main>
    </div>
  `;
};

export default App;
