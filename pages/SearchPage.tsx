// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { Media, PaginatedResponse } from '../types';
import { searchMedia } from '../services/jikanService';
import Loader from '../components/Loader';
import MediaCard from '../components/MediaCard';

interface SearchPageProps {
  type: 'anime' | 'manga';
}

interface PaginationInfo {
  currentPage: number;
  hasNextPage: boolean;
  lastPage: number; // Not provided by API, so we have to manage it
}

const SearchPage: React.FC<SearchPageProps> = ({ type }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Fix: Used React.useMemo after changing to namespace import.
  const query = React.useMemo(() => searchParams.get('q') || '', [searchParams]);
  const page = React.useMemo(() => parseInt(searchParams.get('page') || '1', 10), [searchParams]);

  // Fix: Used React.useState and React.useEffect after changing to namespace import.
  const [results, setResults] = React.useState<Media[]>([]);
  const [pagination, setPagination] = React.useState<PaginationInfo | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  
  React.useEffect(() => {
    if (!query) {
      setResults([]);
      setPagination(null);
      return;
    };

    const performSearch = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await searchMedia(type, query, page);
        setResults(response.results);
        if ('currentPage' in response) {
            const paginatedResponse = response as PaginatedResponse<Media>;
            setPagination({
                currentPage: paginatedResponse.currentPage,
                hasNextPage: paginatedResponse.hasNextPage,
                lastPage: paginatedResponse.hasNextPage ? paginatedResponse.currentPage + 1 : paginatedResponse.currentPage // A simple estimation
            });
        } else {
            setPagination(null); // Manga search has no pagination
        }
      } catch (err) {
        setError('Failed to fetch search results. The API might be busy. Please try again.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    performSearch();
  }, [query, page, type]);

  const handlePageChange = (newPage: number) => {
    navigate(`${location.pathname}?q=${encodeURIComponent(query)}&page=${newPage}`);
     window.scrollTo(0, 0);
  };
  
  if (!query) {
    return (
      <div className="text-center py-20">
        <h1 className="text-3xl font-bold mb-4">Search for {type === 'anime' ? 'Anime' : 'Manga'}</h1>
        <p className="text-text-muted">Use the search bar in the header to find your favorite titles.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-text-primary">
        Results for "<span className="text-accent">{query}</span>"
      </h1>
      
      {loading && <Loader />}
      {error && <p className="text-center text-red-500">{error}</p>}
      
      {!loading && !error && results.length > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {results.map(media => (
              <MediaCard key={media.id} media={media} type={type} />
            ))}
          </div>

          {pagination && (
            <div className="flex justify-center items-center mt-10 space-x-2">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="px-4 py-2 bg-background-secondary rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent hover:text-white transition-colors"
              >
                Previous
              </button>
              <span className="text-text-secondary">
                Page {pagination.currentPage}
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={!pagination.hasNextPage}
                className="px-4 py-2 bg-background-secondary rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent hover:text-white transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {!loading && !error && results.length === 0 && (
         <p className="text-center text-text-muted py-20">No results found.</p>
      )}
    </div>
  );
};

export default SearchPage;
