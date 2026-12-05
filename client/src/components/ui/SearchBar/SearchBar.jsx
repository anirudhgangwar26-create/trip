import { Search, X } from 'lucide-react';
import { useSearchBar } from './SearchBar.js';
import './SearchBar.css';

export default function SearchBar({ value = '', onChange, placeholder = 'Search...' }) {
  const { handleInputChange, handleClear } = useSearchBar(onChange);

  return (
    <div className="search-bar">
      <Search size={16} className="search-bar__icon" />
      <input
        type="text"
        className="search-bar__input"
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={handleClear}
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
