import React, { useState } from 'react';
import htm from 'htm';
import FileUpload from '../../components/FileUpload.js';
import DataTable from '../../components/DataTable.js';
import ColumnMapping from './ColumnMapping.js';
import { validateData } from '../../utils/dataUtils.js';

const html = htm.bind(React.createElement);

const DataInput = ({ onDataReady, initialData }) => {
  const [data, setData] = useState(initialData || []);

  // Mapping State
  const [rawUploadData, setRawUploadData] = useState(null);
  const [isMapping, setIsMapping] = useState(false);

  // 1. File Uploaded -> Raw Data
  const handleDataLoaded = (jsonData) => {
    setRawUploadData(jsonData);
    setIsMapping(true);
  };

  // 2. User Confirms Mapping -> Clean Data
  const handleMappingConfirm = (mapping) => {
    const { timeCol, eventCol, groupCol, eventValue } = mapping;

    const mappedData = rawUploadData.map(row => {
      // Parse Time and Round to 1 decimal
      let time = parseFloat(row[timeCol]);
      if (!isNaN(time)) {
        time = parseFloat(time.toFixed(1));
      } else {
        time = row[timeCol]; // Keep original if NaN, validator will catch it
      }

      // Parse Status based on User Input
      // If row value equals the "Event Value" (loose equality for "1" vs 1), it's an event (1).
      // Otherwise 0.
      const rawStatus = row[eventCol];
      let status = 0;
      if (typeof rawStatus === 'string') {
        status = rawStatus.toLowerCase().trim() === String(eventValue).toLowerCase().trim() ? 1 : 0;
      } else {
        status = rawStatus == eventValue ? 1 : 0;
      }

      // Parse Group
      const group = groupCol ? (row[groupCol] || 'Unknown') : 'All';

      return {
        time,
        status,
        group
      };
    });

    setData(mappedData);
    setIsMapping(false);
    setRawUploadData(null);
  };

  const handleManualEntry = () => {
    setData([{ time: '', status: '', group: 'All' }]);
  };

  // Check if data is valid enough to proceed
  // validateData returns only valid rows. 
  // We check if we have > 0 valid rows and if *all* rows are generally valid (or we just filter silently? User prefers errors).
  // Let's use the strict check: specific rows are valid.
  const validRows = validateData(data);
  const isValid = data.length > 0 && validRows.length > 0;
  // Note: we allow proceeding if at least some rows are valid, but maybe we should warn?
  // User asked for "Eksik veri hatası olmasın".

  if (isMapping && rawUploadData) {
    return html`
        <div>
            <h2 style=${{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>2. Map Columns</h2>
            <${ColumnMapping} 
                data=${rawUploadData} 
                onConfirm=${handleMappingConfirm} 
                onCancel=${() => { setIsMapping(false); setRawUploadData(null); }}
            />
        </div>
      `;
  }

  return html`
    <div>
      <h2 style=${{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>1. Data Input</h2>
      
      ${data.length === 0 ? html`
        <div style=${{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <${FileUpload} onDataLoaded=${handleDataLoaded} />
          
          <div style=${{ textAlign: 'center', position: 'relative' }}>
            <hr style=${{ position: 'absolute', top: '50%', width: '100%', border: 't', borderTop: '1px solid var(--color-border)', margin: 0, zIndex: 0 }} />
            <span style=${{ position: 'relative', background: 'var(--color-bg)', padding: '0 1rem', color: 'var(--color-text-muted)', fontSize: '0.875rem', zIndex: 1, fontWeight: '500' }}>
              OR
            </span>
          </div>

          <div style=${{ textAlign: 'center' }}>
            <button 
              onClick=${handleManualEntry}
              style=${{
        padding: '0.75rem 1.5rem',
        background: 'white',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        color: 'var(--color-primary)',
        fontWeight: '600',
        cursor: 'pointer',
        boxShadow: 'var(--shadow-sm)',
        transition: 'all 0.2s'
      }}
            >
              Enter Data Manually
            </button>
          </div>
        </div>
      ` : html`
        <div style=${{ marginTop: '2rem' }}>
          <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style=${{ fontSize: '1rem', fontWeight: '500', marginBottom: '0.5rem' }}>Review & Edit Data</h3>
            <button 
              onClick=${() => { if (confirm('Clear all data and start over?')) setData([]); }}
              style=${{ fontSize: '0.875rem', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Clear & Start Over
            </button>
          </div>
          
          <p style=${{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            Ensure "Time" is numeric and "Status" is 0 (censored) or 1 (event).
          </p>
          <${DataTable} data=${data} onChange=${setData} />
          
          <div style=${{ marginTop: '2rem', textAlign: 'right' }}>
            <button 
              disabled=${!isValid}
              onClick=${() => onDataReady(data)}
              style=${{
        padding: '0.75rem 1.5rem',
        background: isValid ? 'var(--color-primary)' : '#ccc',
        color: 'white',
        border: 'none',
        borderRadius: 'var(--radius-md)',
        fontWeight: '600',
        cursor: isValid ? 'pointer' : 'not-allowed',
        transition: 'background 0.2s'
      }}
            >
              Proceed to Analysis →
            </button>
            ${!isValid && html`<p style=${{ color: 'red', fontSize: '0.875rem', marginTop: '0.5rem' }}>Please fix invalid or missing data rows.</p>`}
          </div>
        </div>
      `}
    </div>
  `;
};

export default DataInput;
