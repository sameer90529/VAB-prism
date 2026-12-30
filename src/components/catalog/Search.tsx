import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search as SearchIcon, X } from 'lucide-react';
import { getComponentRoute, searchComponents } from '../../data/catalog';
import { getCategoryById } from '../../data/categories';
import type { CategoryId } from '../../types/component';

interface SearchProps {
  variant?: 'inline' | 'command';
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  categoryFilter?: CategoryId | 'all';
  className?: string;
  id?: string;
}

export function Search({
  variant = 'inline',
  value,
  onChange,
  placeholder = 'Search components by name or description...',
  categoryFilter = 'all',
  className = '',
  id,
}: SearchProps) {
  const navigate = useNavigate();
  const [internalQuery, setInternalQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const query = value !== undefined ? value : internalQuery;
  const setQuery = (next: string) => {
    if (onChange) {
      onChange(next);
    } else {
      setInternalQuery(next);
    }
    setActiveIndex(0);
  };

  const results = useMemo(
    () => (variant === 'command' ? searchComponents(query, categoryFilter).slice(0, 8) : []),
    [query, categoryFilter, variant]
  );

  useEffect(() => {
    if (variant !== 'command') return;

    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsOpen(true);
        window.setTimeout(() => inputRef.current?.focus(), 0);
      } else if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [variant]);

  if (variant === 'inline') {
    return (
      <div className={`relative w-full ${className}`}>
        <SearchIcon
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
          style={{ color: 'var(--text-subtle)' }}
          aria-hidden="true"
        />
        <input
          id={id}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label="Search components"
          className="h-10 w-full rounded-xl border pl-10 pr-9 text-sm outline-none transition-colors"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-primary)',
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 transition-colors"
            style={{ color: 'var(--text-subtle)' }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <SearchIcon
          className="pointer-events-none absolute left-3 h-4 w-4"
          style={{ color: 'var(--text-subtle)' }}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls="prism-global-search-results"
          aria-autocomplete="list"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={(e) => {
            if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
              setIsOpen(true);
              return;
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((prev) =>
                results.length ? (prev - 1 + results.length) % results.length : 0
              );
            } else if (e.key === 'Enter' && results[activeIndex]) {
              e.preventDefault();
              navigate(getComponentRoute(results[activeIndex]));
              setIsOpen(false);
              setQuery('');
              inputRef.current?.blur();
            }
          }}
          placeholder="Search components..."
          aria-label="Search components globally"
          className="h-9 w-full rounded-lg border pl-9 pr-14 text-sm outline-none transition-all"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: isOpen ? 'var(--accent-violet)' : 'var(--border-default)',
            color: 'var(--text-primary)',
          }}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search query"
            className="absolute right-2 cursor-pointer rounded p-1"
            style={{ color: 'var(--text-subtle)' }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd
            className="pointer-events-none absolute right-2 hidden rounded border px-1.5 py-0.5 text-[10px] font-medium sm:inline-block"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-subtle)',
            }}
          >
            Ctrl K
          </kbd>
        )}
      </div>

      {isOpen && (
        <div
          id="prism-global-search-results"
          role="listbox"
          className="prism-scrollbar absolute right-0 top-[calc(100%+8px)] z-50 w-full min-w-[290px] max-w-[420px] overflow-hidden rounded-2xl border p-1.5 sm:w-[360px]"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-default)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <div
            className="flex items-center justify-between px-3 py-1.5 text-[11px] font-medium"
            style={{ color: 'var(--text-subtle)' }}
          >
            <span>{query.trim() ? 'Search Results' : 'Suggested Components'}</span>
            <span>{results.length} shown</span>
          </div>

          {results.length === 0 ? (
            <div className="px-3 py-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              No components match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="max-h-[320px] overflow-y-auto">
              {results.map((item, idx) => {
                const cat = getCategoryById(item.category);
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        navigate(getComponentRoute(item));
                        setIsOpen(false);
                        setQuery('');
                      }}
                      className="flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors"
                      style={{
                        backgroundColor: isActive ? 'var(--bg-muted)' : 'transparent',
                      }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="truncate text-sm font-medium"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {item.name}
                          </span>
                          <span
                            className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor:
                                item.category === 'interactive-data'
                                  ? 'var(--bg-badge-accent)'
                                  : 'var(--bg-badge-blue)',
                              color:
                                item.category === 'interactive-data'
                                  ? 'var(--accent-violet)'
                                  : 'var(--accent-blue)',
                            }}
                          >
                            {cat?.shortName}
                          </span>
                        </div>
                        <p
                          className="mt-0.5 line-clamp-1 text-xs"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {item.description}
                        </p>
                      </div>
                      <ArrowUpRight
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        style={{ color: 'var(--text-subtle)' }}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div
            className="mt-1 flex items-center justify-between border-t px-3 py-2 text-[11px]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-subtle)',
            }}
          >
            <span>Enter to open • Esc to close</span>
            <button
              type="button"
              onClick={() => {
                navigate(`/components${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
                setIsOpen(false);
              }}
              className="cursor-pointer font-medium transition-colors"
              style={{ color: 'var(--accent-violet)' }}
            >
              View all 24
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
