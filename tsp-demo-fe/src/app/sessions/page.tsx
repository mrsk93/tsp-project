'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useSessions } from '@/hooks/useSessions';
import { sessionApi } from '@/lib/api';
import { SearchResult } from '@/types/session';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { SessionCard } from '@/components/session/SessionCard';

export default function SessionsPage() {
  const { sessions, isLoading, error, refetch } = useSessions();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }

    setIsSearching(true);
    setSearchError(null);

    try {
      const results = await sessionApi.search(searchQuery);
      setSearchResults(results);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery]);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults(null);
    setSearchError(null);
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-foreground">Therapy Sessions</h1>
        <Link href="/">
          <Button>Upload New Session</Button>
        </Link>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="py-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search sessions by content..."
              className="flex-1 px-4 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
            />
            <Button onClick={handleSearch} isLoading={isSearching}>
              Search
            </Button>
            {searchResults !== null && (
              <Button variant="outline" onClick={clearSearch}>
                Clear
              </Button>
            )}
          </div>
          {searchError && <p className="mt-2 text-sm text-destructive">{searchError}</p>}
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchResults !== null && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Search Results ({searchResults.length})
          </h2>
          {searchResults.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">No matching sessions found.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {searchResults.map((result) => (
                <Link key={result.chunkId} href={`/sessions/${result.sessionId}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="py-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium text-foreground">
                          {result.session?.filename || 'Unknown Session'}
                        </span>
                         <span className="text-sm text-primary">
                          {result.similarity.toFixed(1)}% match
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-3">{result.content}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sessions List */}
      {searchResults === null && (
        <>
          {isLoading ? (
            <div className="flex items-center justify-center min-h-[200px]">
              <Spinner size="lg" />
            </div>
          ) : error ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-destructive mb-4">{error}</p>
                <Button onClick={refetch} variant="outline">
                  Retry
                </Button>
              </CardContent>
            </Card>
          ) : sessions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <svg
                  className="w-12 h-12 text-muted-foreground mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                  />
                </svg>
                <h3 className="text-lg font-medium text-foreground mb-2">No sessions yet</h3>
                <p className="text-muted-foreground mb-4">Upload your first therapy session to get started.</p>
                <Link href="/">
                  <Button>Upload Session</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {sessions.map((session) => (
                <SessionCard key={session.id} session={session} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
