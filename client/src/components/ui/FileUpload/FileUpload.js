import { useRef, useState } from 'react';

export function useFileUpload(onFileSelect) {
  const inputRef = useRef(null);
  const [selectedName, setSelectedName] = useState('');

  const handleOpenPicker = () => {
    if (inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleChange = (event) => {
    const file = event.target.files?.[0] || null;
    setSelectedName(file ? file.name : '');
    if (onFileSelect) {
      onFileSelect(file);
    }
  };

  return {
    inputRef,
    selectedName,
    handleOpenPicker,
    handleChange,
  };
}
