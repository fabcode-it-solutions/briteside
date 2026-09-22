'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Search, User, Users } from 'lucide-react';
import { useSocial, UserSearchResult } from '@/hooks/useSocial';
import { useDebounce } from '@/hooks/useDebounce';
import Image from 'next/image';

interface UserSearchProps {
  onUserSelect?: (user: UserSearchResult) => void;
  selectedUsers?: string[];
  multiSelect?: boolean;
  placeholder?: string;
}

const UserSearch = React.memo<UserSearchProps>(
  ({ onUserSelect, selectedUsers = [], multiSelect = false, placeholder = 'Search users...' }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<UserSearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const debouncedQuery = useDebounce(query, 300);
    const { searchUsers } = useSocial();
    const searchRef = useRef<string>('');

    useEffect(() => {
      const currentQuery = debouncedQuery?.trim() || '';

      if (currentQuery.length < 2) {
        setResults([]);
        setIsSearching(false);
        searchRef.current = '';
        return;
      }

      if (searchRef.current === currentQuery) return;

      const performSearch = async () => {
        searchRef.current = currentQuery;
        setIsSearching(true);
        try {
          const users = await searchUsers(currentQuery);
          if (searchRef.current === currentQuery) setResults(users);
        } catch (error) {
          console.error('Search failed:', error);
          if (searchRef.current === currentQuery) setResults([]);
        } finally {
          if (searchRef.current === currentQuery) setIsSearching(false);
        }
      };

      performSearch();
    }, [debouncedQuery, searchUsers]);

    const handleUserClick = useCallback(
      (user: UserSearchResult) => {
        onUserSelect?.(user);
        if (!multiSelect) {
          setQuery('');
          setResults([]);
        }
      },
      [onUserSelect, multiSelect]
    );

    const isUserSelected = useCallback(
      (userId: string) => selectedUsers.includes(userId),
      [selectedUsers]
    );

    const shouldShowResults = useMemo(
      () => query.length >= 2 || results.length > 0,
      [query.length, results.length]
    );

    return (
      <div className="relative">
        {/* Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-2 bg-[#1a1a1a] border border-[#2a2a2a]  text-primary dark:text-white rounded-lg placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#4ade80] focus:border-transparent transition-all"
          />
        </div>

        {/* Dropdown */}
        {shouldShowResults && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg shadow-2xl z-50 max-h-80 overflow-y-auto">
            {isSearching ? (
              <div className="p-4 text-center text-gray-400">
                <div className="animate-spin w-5 h-5 border-2 border-[#4ade80] border-t-transparent rounded-full mx-auto mb-2" />
                <span className="text-sm">Searching...</span>
              </div>
            ) : results.length > 0 ? (
              <div className="py-1">
                {results.map(user => (
                  <button
                    key={user.id}
                    onClick={() => handleUserClick(user)}
                    disabled={isUserSelected(user.id)}
                    className={`w-full px-4 py-3 text-left flex items-center space-x-3 transition-colors
                      ${
                        isUserSelected(user.id)
                          ? 'bg-[#4ade80]/10 cursor-not-allowed'
                          : 'hover:bg-[#2a2a2a] cursor-pointer'
                      }`}
                  >
                    {/* Avatar */}
                    <div className="w-10 h-10 bg-[#2a2a2a] rounded-full flex items-center justify-center flex-shrink-0 ring-1 ring-[#3a3a3a]">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt={user.firstName}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5 text-gray-400" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className="font-medium  text-primary dark:text-white truncate">
                          {user.firstName} {user.lastName}
                        </p>
                        {isUserSelected(user.id) && (
                          <span className="text-xs bg-[#4ade80]/20 text-[#4ade80] px-2 py-0.5 rounded-full">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 truncate">@{user.username}</p>
                      {user.email ? (
                        <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>
                      ) : user.bio ? (
                        <p className="text-xs text-gray-500 truncate mt-0.5">{user.bio}</p>
                      ) : null}
                    </div>

                    {/* Followers */}
                    <div className="flex items-center gap-1 text-xs text-gray-500 flex-shrink-0">
                      <Users className="w-3 h-3" />
                      <span>{user.followersCount}</span>
                    </div>
                  </button>
                ))}
              </div>
            ) : query.length >= 2 ? (
              <div className="p-6 text-center text-gray-500">
                <User className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                <p className="text-sm text-gray-400">No users found</p>
                <p className="text-xs mt-1 text-gray-600">Try a different search term</p>
              </div>
            ) : null}
          </div>
        )}
      </div>
    );
  }
);

UserSearch.displayName = 'UserSearch';

export default UserSearch;
