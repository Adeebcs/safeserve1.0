'use client';

import { useState } from 'react';

interface LanguageInputProps {
  languages: string[];
  onAdd: (language: string) => void;
  onRemove: (index: number) => void;
  error?: string;
}

export default function LanguageInput({
  languages,
  onAdd,
  onRemove,
  error
}: LanguageInputProps) {
  const [newLanguage, setNewLanguage] = useState('');

  const handleAddLanguage = () => {
    if (newLanguage.trim()) {
      onAdd(newLanguage.trim());
      setNewLanguage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddLanguage();
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">Languages</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={newLanguage}
          onChange={(e) => setNewLanguage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Add a language"
          className={`flex-1 rounded-md border ${
            error ? 'border-red-500' : 'border-gray-300'
          } shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900`}
        />
        <button
          type="button"
          onClick={handleAddLanguage}
          className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Add
        </button>
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
      <div className="flex flex-wrap gap-2 mt-2">
        {languages?.map((lang, index) => (
          <div key={index} className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full">
            <span className="text-sm text-gray-900">{lang}</span>
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="text-gray-900 hover:text-red-500"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
} 