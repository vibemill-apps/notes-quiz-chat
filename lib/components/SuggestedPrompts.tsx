import { suggestedPrompts } from "@/lib/data";

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

export default function SuggestedPrompts({ onSelect }: SuggestedPromptsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {suggestedPrompts.map((prompt, idx) => (
        <button
          key={idx}
          onClick={() => onSelect(prompt)}
          className="text-xs bg-gray-100 dark:bg-gray-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-gray-600 dark:text-gray-300 hover:text-indigo-700 dark:hover:text-indigo-300 transition px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
