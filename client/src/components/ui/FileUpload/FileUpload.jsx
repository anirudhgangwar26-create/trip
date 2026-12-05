import { UploadCloud } from 'lucide-react';
import { useFileUpload } from './FileUpload.js';
import './FileUpload.css';

export default function FileUpload({
  label = 'Upload CSV File',
  accept = '.csv',
  hint = 'Accepted format: .csv up to 2MB',
  onFileSelect,
}) {
  const { inputRef, selectedName, handleOpenPicker, handleChange } = useFileUpload(onFileSelect);

  return (
    <div className="file-upload">
      {label && <span className="file-upload__label">{label}</span>}
      <button type="button" className="file-upload__dropzone" onClick={handleOpenPicker}>
        <UploadCloud size={26} className="file-upload__icon" />
        <span className="file-upload__primary">
          {selectedName ? `Selected: ${selectedName}` : 'Click to choose a CSV file'}
        </span>
        <span className="file-upload__hint">{hint}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={handleChange}
      />
    </div>
  );
}
