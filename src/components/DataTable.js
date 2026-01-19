import React from 'react';
import htm from 'htm';

const html = htm.bind(React.createElement);

const DataTable = ({ data, onChange }) => {
  const headers = ['time', 'status', 'group'];

  const handleCellChange = (rowIndex, field, value) => {
    const newData = [...data];
    newData[rowIndex] = { ...newData[rowIndex], [field]: value };
    onChange(newData);
  };

  const handleDeleteRow = (rowIndex) => {
    const newData = data.filter((_, index) => index !== rowIndex);
    onChange(newData);
  };

  const handleAddRow = () => {
    onChange([...data, { time: '', status: '', group: '' }]);
  };

  return html`
    <div style=${{ overflowX: 'auto', marginTop: '1rem' }}>
      <table style=${{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
        <thead>
          <tr style=${{ borderBottom: '2px solid var(--color-border)', textAlign: 'left' }}>
            <th style=${{ padding: '0.75rem' }}>Time</th>
            <th style=${{ padding: '0.75rem' }}>Status (0/1)</th>
            <th style=${{ padding: '0.75rem' }}>Group</th>
            <th style=${{ padding: '0.75rem', width: '50px' }}></th>
          </tr>
        </thead>
        <tbody>
          ${data.map((row, index) => html`
            <tr key=${index} style=${{ borderBottom: '1px solid var(--color-border)' }}>
              <td style=${{ padding: '0.5rem' }}>
                <input 
                  type="number" 
                  value=${row.time || ''} 
                  onInput=${(e) => handleCellChange(index, 'time', e.target.value)}
                  style=${{ width: '100%', padding: '0.25rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                />
              </td>
              <td style=${{ padding: '0.5rem' }}>
                <select 
                  value=${row.status !== undefined && row.status !== '' ? row.status : ''} 
                  onChange=${(e) => handleCellChange(index, 'status', e.target.value)}
                  style=${{ width: '100%', padding: '0.25rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                >
                   <option value="">Select...</option>
                   <option value="0">0 (Censored)</option>
                   <option value="1">1 (Event)</option>
                </select>
              </td>
              <td style=${{ padding: '0.5rem' }}>
                <input 
                  type="text" 
                  value=${row.group || ''} 
                  onInput=${(e) => handleCellChange(index, 'group', e.target.value)}
                  style=${{ width: '100%', padding: '0.25rem', border: '1px solid var(--color-border)', borderRadius: '4px' }}
                />
              </td>
              <td style=${{ padding: '0.5rem', textAlign: 'center' }}>
                <button 
                  onClick=${() => handleDeleteRow(index)}
                  style=${{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold' }}
                  title="Delete Row"
                >
                  ✕
                </button>
              </td>
            </tr>
          `)}
        </tbody>
      </table>
      <button 
        onClick=${handleAddRow}
        style=${{
      marginTop: '1rem',
      padding: '0.5rem 1rem',
      background: 'var(--color-primary)',
      color: 'white',
      border: 'none',
      borderRadius: 'var(--radius-md)',
      cursor: 'pointer',
      fontWeight: '500'
    }}
      >
        + Add Row
      </button>
    </div>
  `;
};

export default DataTable;
