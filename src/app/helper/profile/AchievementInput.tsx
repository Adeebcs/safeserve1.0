'use client';

import { useState } from 'react';

interface AchievementInputProps {
  achievements: string[];
  onAdd: (achievement: string) => void;
  onRemove: (index: number) => void;
}

export default function AchievementInput({
  achievements,
  onAdd,
  onRemove
}: AchievementInputProps) {
  const [newAchievement, setNewAchievement] = useState('');

  const handleAddAchievement = () => {
    if (newAchievement.trim()) {
      onAdd(newAchievement.trim());
      setNewAchievement('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddAchievement();
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">Achievements</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={newAchievement}
          onChange={(e) => setNewAchievement(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Add an achievement"
          className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-gray-900"
        />
        <button
          type="button"
          onClick={handleAddAchievement}
          className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Add
        </button>
      </div>
      {achievements && achievements.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {achievements.map((achievement, index) => (
            <div key={index} className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full">
              <span className="text-sm text-gray-900">{achievement}</span>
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
      )}
    </div>
  );
} 