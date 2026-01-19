import React, { useCallback } from 'react';
import htm from 'htm';
import * as XLSX from 'xlsx';
import { normalizeDataset } from '../utils/dataUtils.js';

const html = htm.bind(React.createElement);

const FileUpload = ({ onDataLoaded }) => {
  const [isLoading, setIsLoading] = React.useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsLoading(true);
    // Small delay to allow UI to update
    await new Promise(resolve => setTimeout(resolve, 50));

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      if (!jsonData || jsonData.length === 0) {
        throw new Error("The file appears to be empty.");
      }

      // Return raw data for manual mapping
      onDataLoaded(jsonData);
    } catch (error) {
      console.error("Error reading file:", error);
      alert(`Error reading file: ${error.message || "Unknown error"}. Please make sure it is a valid Excel or CSV file.`);
    } finally {
      setIsLoading(false);
      // Reset input so same file can be selected again
      e.target.value = '';
    }
  };

  return html`
    <div style=${{
      border: '2px dashed var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: '2rem',
      textAlign: 'center',
      cursor: isLoading ? 'wait' : 'pointer',
      transition: 'border-color 0.2s',
      background: '#f1f5f9',
      opacity: isLoading ? 0.7 : 1
    }}>
      <input 
        type="file" 
        accept=".xlsx, .xls, .csv" 
        onChange=${handleFileChange}
        style=${{ display: 'none' }} 
        id="file-upload"
        disabled=${isLoading}
      />
      <label for="file-upload" style=${{ cursor: isLoading ? 'wait' : 'pointer', display: 'block', width: '100%', height: '100%' }}>
        ${isLoading ? html`
            <div style=${{ color: 'var(--color-primary)', fontWeight: '600' }}>
                 Processing File...
            </div>
        ` : html`
            <div style=${{ fontWeight: '500', color: 'var(--color-primary)' }}>
              Click to Upload Excel/CSV
            </div>
            <div style=${{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
              Supported formats: .xlsx, .xls, .csv
            </div>
        `}
      </label>
    </div>
  `;
};

export default FileUpload;
