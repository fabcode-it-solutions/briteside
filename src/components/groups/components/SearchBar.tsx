import { Search } from 'lucide-react';
import { memo, useCallback, useState } from 'react';

export const SearchBar = memo(function SearchBar({
  onSearch,
}: {
  onSearch: (val: string) => void;
}) {
  const [input, setInput] = useState('');
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setInput(val);
      onSearch(val);
    },
    [onSearch]
  );

  return (
    <div className="flex justify-center mb-8">
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search groups..."
          value={input}
          onChange={handleChange}
          className="w-full pl-10 pr-4 py-2 border border-input rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
        />
      </div>
    </div>
  );
});
