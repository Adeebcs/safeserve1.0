'use client';

import { useState } from 'react';

interface ExperienceInputProps {
  experience: string;
  onAdd: (experience: string) => void;
}

export default function ExperienceInput({
  experience,
  onAdd
}: ExperienceInputProps) {
  const [newExperience, setNewExperience] = useState('');

  const handleAddExperience = () => {
    if (newExperience.trim()) {
      const updatedExperience = experience 
        ? `${experience}\n${newExperience.trim()}`
        : newExperience.trim();
      onAdd(updatedExperience);
      setNewExperience('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddExperience();
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">Experience</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={newExperience}
          onChange={(e) => setNewExperience(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Add an experience"
          className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-gray-900"
        />
        <button
          type="button"
          onClick={handleAddExperience}
          className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Add
        </button>
      </div>
      {experience && (
        <div className="mt-2 space-y-2">
          {experience.split('\n').map((exp, index) => (
            <div key={index} className="bg-gray-100 px-3 py-2 rounded">
              <p className="text-sm text-gray-900">{exp}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 