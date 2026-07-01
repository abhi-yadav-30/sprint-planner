import React, { useEffect, useState } from 'react';
import { Input } from './Input.tsx';
import { Search, X } from 'lucide-react';
import { Button } from './Button.tsx';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  debounceMs?: number;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search backlog tasks...',
  className,
  debounceMs = 300,
}) => {
  const [localValue, setLocalValue] = useState(value);

  // Sync state if value changes externally
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Debounce effects
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(localValue);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [localValue, onChange, debounceMs]);

  return (
    <Input
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      placeholder={placeholder}
      className={className}
      leftIcon={<Search className="w-4 h-4 text-gray-400 dark:text-gray-500" />}
      rightIcon={
        localValue ? (
          <Button
            variant="ghost"
            size="sm"
            className="p-1 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 rounded-md"
            onClick={() => setLocalValue('')}
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        ) : undefined
      }
    />
  );
};
