import { AlertCircle } from "lucide-react";

export default function ErrorBanner({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="max-w-6xl mx-auto px-6 mt-4">
      <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-900 p-4 rounded-sm">
        <AlertCircle className="flex-shrink-0 mt-0.5" size={18} />
        <div className="flex-1 text-sm">{message}</div>
        <button
          onClick={onClose}
          className="text-red-700 hover:text-red-900 text-xs underline"
        >
          סגור
        </button>
      </div>
    </div>
  );
}
