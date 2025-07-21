'use client';

import { DocumentIcon } from '@heroicons/react/24/outline';
import { Attachment } from './types';

interface AttachmentManagerProps {
  attachments: Attachment[];
  onUpload: (file: File) => Promise<void>;
  onRemove: (attachmentName: string) => void;
  uploading: boolean;
}

export default function AttachmentManager({
  attachments,
  onUpload,
  onRemove,
  uploading
}: AttachmentManagerProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Attachments</h3>
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <input
            type="file"
            onChange={handleFileChange}
            className="hidden"
            id="attachment-upload"
          />
          <label
            htmlFor="attachment-upload"
            className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 cursor-pointer"
          >
            {uploading ? 'Uploading...' : 'Add Attachment'}
          </label>
        </div>
        {attachments && attachments.length > 0 && (
          <div className="space-y-2">
            {attachments.map((attachment, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                <div className="flex items-center space-x-3">
                  <DocumentIcon className="h-6 w-6 text-gray-900" />
                  <span className="text-sm text-gray-900">{attachment.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-900">
                    {(attachment.size / 1024).toFixed(1)} KB
                  </span>
                  <button
                    onClick={() => onRemove(attachment.name)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 