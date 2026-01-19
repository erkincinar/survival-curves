import React, { useState, useEffect } from 'react';
import htm from 'htm';

const html = htm.bind(React.createElement);

const ColumnMapping = ({ data, onConfirm, onCancel }) => {
    if (!data || data.length === 0) return null;

    const headers = Object.keys(data[0]);
    const sampleRow = data[0];

    // Heuristic defaults
    const findMatch = (regex) => headers.find(h => regex.test(h)) || '';

    const [timeCol, setTimeCol] = useState(findMatch(/time|sure|duration|follow|ay|month|day/i));
    const [eventCol, setEventCol] = useState(findMatch(/status|event|durum|olum|alive|dead|ex/i));
    const [groupCol, setGroupCol] = useState(findMatch(/group|grup|arm|kol|tedavi|treatment/i) || 'None');

    // Event Definition
    const [eventValue, setEventValue] = useState('1'); // What value means "Event occurred"?

    // Determine unique values for Event column to help user
    const uniqueEventValues = React.useMemo(() => {
        if (!eventCol) return [];
        const set = new Set(data.map(d => d[eventCol]));
        return Array.from(set).slice(0, 10); // Limit to 10
    }, [data, eventCol]);

    const handleConfirm = () => {
        if (!timeCol || !eventCol) {
            alert("Please select columns for Time and Event/Status.");
            return;
        }

        onConfirm({
            timeCol,
            eventCol,
            groupCol: groupCol === 'None' ? null : groupCol,
            eventValue
        });
    };

    return html`
    <div style=${{ background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--color-border)', marginBottom: '1rem' }}>
      <h3 style=${{ marginTop: 0, marginBottom: '1rem', fontSize: '1.1rem' }}>Map Your Data Columns</h3>
      
      <p style=${{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1.5rem' }}>
        We detected the following columns. Please tell us which one corresponds to Time, Status, and Group.
      </p>

      <div style=${{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        <!-- Time Column -->
        <div>
          <label style=${{ display: 'block', fontWeight: '500', marginBottom: '0.5rem' }}>Time Column</label>
          <select 
            value=${timeCol} 
            onChange=${(e) => setTimeCol(e.target.value)}
            style=${{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          >
            <option value="">-- Select Time Column --</option>
            ${headers.map(h => html`<option key=${h} value=${h}>${h} (e.g. ${sampleRow[h]})</option>`)}
          </select>
          <div style=${{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
            Must be numeric (months, days, etc.)
          </div>
        </div>

        <!-- Group Column -->
        <div>
          <label style=${{ display: 'block', fontWeight: '500', marginBottom: '0.5rem' }}>Group Column (Optional)</label>
          <select 
            value=${groupCol} 
            onChange=${(e) => setGroupCol(e.target.value)}
            style=${{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          >
            <option value="None">-- No Grouping (Single Cohort) --</option>
            ${headers.map(h => html`<option key=${h} value=${h}>${h} (e.g. ${sampleRow[h]})</option>`)}
          </select>
        </div>

        <!-- Event Column -->
        <div>
          <label style=${{ display: 'block', fontWeight: '500', marginBottom: '0.5rem' }}>Status/Event Column</label>
          <select 
            value=${eventCol} 
            onChange=${(e) => setEventCol(e.target.value)}
            style=${{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          >
            <option value="">-- Select Status Column --</option>
            ${headers.map(h => html`<option key=${h} value=${h}>${h} (e.g. ${sampleRow[h]})</option>`)}
          </select>
        </div>

        <!-- Event Value Definition -->
        <div>
          <label style=${{ display: 'block', fontWeight: '500', marginBottom: '0.5rem' }}>Which value means "Event" (Dead/Progression)?</label>
          <input 
            type="text" 
            value=${eventValue} 
            onInput=${(e) => setEventValue(e.target.value)}
            placeholder="e.g. 1, Dead, Yes"
            style=${{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          />
          ${uniqueEventValues.length > 0 && html`
             <div style=${{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.5rem' }}>
                Values found: ${uniqueEventValues.map(v => String(v)).join(', ')}...
             </div>
          `}
        </div>

      </div>

      <div style=${{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
        <button 
          onClick=${onCancel}
          style=${{ padding: '0.5rem 1rem', background: 'white', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer' }}
        >
          Cancel
        </button>
        <button 
          onClick=${handleConfirm}
          style=${{ padding: '0.5rem 1.5rem', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '4px', fontWeight: '600', cursor: 'pointer' }}
        >
          Apply Mapping
        </button>
      </div>

    </div>
  `;
};

export default ColumnMapping;
