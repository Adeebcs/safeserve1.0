'use client';

import { useState } from 'react';

interface LanguageInputProps {
  languages: string[];
  errors: Record<string, string>;
  onLanguagesChange: (languages: string[]) => void;
}

export default function LanguageInput({ languages, errors, onLanguagesChange }: LanguageInputProps) {
  const [newLanguage, setNewLanguage] = useState('');

  const getFieldError = (fieldName: string) => {
    return errors[fieldName];
  };

  const handleAddLanguage = () => {
    if (newLanguage.trim()) {
      onLanguagesChange([...languages, newLanguage.trim()]);
      setNewLanguage('');
    }
  };

  const handleRemoveLanguage = (index: number) => {
    onLanguagesChange(languages.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-black">Languages</h3>
      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={newLanguage}
            onChange={(e) => setNewLanguage(e.target.value)}
            placeholder="Add a language"
            className={`flex-1 rounded-md border ${
              getFieldError('language') ? 'border-red-500' : 'border-gray-300'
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
        {languages && languages.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {languages.map((lang, index) => (
              <div key={index} className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full">
                <span className="text-sm text-black">{lang}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveLanguage(index)}
                  className="text-black hover:text-red-500"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        {getFieldError('language') && (
          <p className="mt-1 text-sm text-red-600">{getFieldError('language')}</p>
        )}
      </div>
    </div>
  );
} 