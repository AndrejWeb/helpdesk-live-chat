import { useState } from 'react';
import { Send } from 'lucide-react';
import { Button } from '../ui/Button';

interface MessageComposerProps {
  onSend: (content: string, isInternal: boolean) => void;
  showInternalToggle?: boolean;
  placeholder?: string;
}

export function MessageComposer({ onSend, showInternalToggle = false, placeholder = 'Type your reply...' }: MessageComposerProps) {
  const [content, setContent] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSend(content.trim(), isInternal);
    setContent('');
    setIsInternal(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-4">
      {showInternalToggle && (
        <div className="flex items-center gap-2 mb-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isInternal}
              onChange={(e) => setIsInternal(e.target.checked)}
              className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-500"
            />
            <span className={`text-sm font-medium ${isInternal ? 'text-yellow-700' : 'text-gray-600'}`}>
              Internal Note
            </span>
          </label>
        </div>
      )}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        rows={4}
        className={`w-full border rounded-lg px-3 py-2 text-sm resize-none focus:ring-2 focus:outline-none ${
          isInternal
            ? 'border-yellow-300 bg-yellow-50 focus:ring-yellow-500'
            : 'border-gray-300 focus:ring-indigo-500'
        }`}
      />
      <div className="flex justify-end mt-3">
        <Button type="submit" variant={isInternal ? 'secondary' : 'primary'} size="sm">
          <Send size={16} className="mr-1.5" />
          {isInternal ? 'Add Note' : 'Send Reply'}
        </Button>
      </div>
    </form>
  );
}
