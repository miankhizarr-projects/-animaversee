// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { Media, PaginatedResponse } from '../types';
import { 
  getTrendingAnime, getPopularAnime, getRecentAnime, 
  getTrendingManga, getPopularManga, getRecentManga 
} from '../services/jikanService';
import Loader from '../components/Loader';
import MediaCard from '../components/MediaCard';

interface ListPageProps {
  mediaType: 'anime' | 'manga';
  listType: 'trending' | 'popular' | 'recent';
}

interface PaginationInfo {
  currentPage: number;
  hasNextPage: boolean;
}

const listTypeToTitle = (mediaType: string, listType: string) => {
  const media = mediaType.charAt(0).toUpperCase() + mediaType.slice(1);
  const list = listType.charAt(0).toUpperCase() + listType.slice(1);
  if (list === 'Recent') {
    return `Recently Updated ${media}`;
  }
  return `${list} ${media}`;
};

const ListPage: React.FC<ListPageProps> = ({ mediaType, listType }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Fix: Used React.useMemo after changing to namespace import.
  const page = React.useMemo(() => parseInt(searchParams.get('page') || '1', 10), [searchParams]);
  const perPage = 24;

  // Fix: Used React.useState and React.useEffect after changing to namespace import.
  const [results, setResults] = React.useState<Media[]>([]);
  const [pagination, setPagination] = React.useState<PaginationInfo | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  
  const title = React.useMemo(() => listTypeToTitle(mediaType, listType), [mediaType, listType]);

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      setResults([]);
      setPagination(null);

      try {
        let response: PaginatedResponse<Media> | { results: Media[] };

        if (mediaType === 'anime') {
          if (listType === 'trending') {
            response = await getTrendingAnime(page, perPage);
          } else if (listType === 'popular') {
            response = await getPopularAnime(page, perPage);
          } else { // recent
            response = await getRecentAnime();
          }
        } else { // manga
          if (listType === 'trending') {
            response = await getTrendingManga();
          } else if (listType === 'popular') {
            response = await getPopularManga();
          } else { // recent
            response = await getRecentManga();
          }
        }
        
        setResults(response.results);

        if ('currentPage' in response) {
            const paginatedResponse = response as PaginatedResponse<Media>;
            setPagination({
                currentPage: paginatedResponse.currentPage,
                hasNextPage: paginatedResponse.hasNextPage,
            });
        } else {
            setPagination(null);
        }
      } catch (err) {
        setError(`Failed to fetch ${title}. The API might be busy. Please try again.`);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
    window.scrollTo(0, 0);
  }, [page, mediaType, listType, title]);

  React.useEffect(() => {
    if (!loading && results.length > 0) {
      const contextDetail = {
        page: `List: ${title}`,
        content: {
          description: `A list of ${title}`,
          items: results.map(i => i.title.romaji)
        }
      };
      const event = new CustomEvent('animaa-verse:context-update', { detail: contextDetail });
      window.dispatchEvent(event);
    }
  }, [loading, results, title]);

  const handlePageChange = (newPage: number) => {
    navigate(`${location.pathname}?page=${newPage}`);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-text-primary border-l-4 border-accent pl-4">
        {title}
      </h1>
      
      {loading && <Loader />}
      {error && <p className="text-center text-red-500">{error}</p>}
      
      {!loading && !error && results.length > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {results.map(media => (
              <MediaCard key={media.id} media={media} type={mediaType} />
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

export default ListPage;