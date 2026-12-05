export function useSearchBar(onChange) {
  const handleInputChange = (event) => {
    if (onChange) {
      onChange(event.target.value);
    }
  };

  const handleClear = () => {
    if (onChange) {
      onChange('');
    }
  };

  return {
    handleInputChange,
    handleClear,
  };
}
