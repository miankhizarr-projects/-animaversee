// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Media } from '../types';
import StarRating from './StarRating';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../utils/supabase';
import AIAnalysisModal from './AIAnalysisModal';

interface MediaCardProps {
  media: Media;
  type: 'anime' | 'manga';
  onRemove?: (mediaId: string) => void;
}

// Helper to consistently determine the database media type ('anime' or 'manga') from the API response type (e.g., 'TV', 'MANGA', 'NOVEL').
const getDbMediaType = (apiType: string | undefined): 'anime' | 'manga' => {
    if (!apiType) return 'anime'; // Default to anime if type is missing
    const upperType = apiType.toUpperCase();
    switch (upperType) {
        case 'MANGA':
        case 'NOVEL':
        case 'ONE_SHOT':
            return 'manga';
        default: // TV, MOVIE, ONA, etc., are all considered anime
            return 'anime';
    }
};

const MediaCard: React.FC<MediaCardProps> = ({ media, type, onRemove }) => {
  const title = media.title.romaji || media.title.english || media.title.native || 'No title';
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Fix: Used React.useState, React.useRef, React.useEffect after changing to namespace import.
  const [isListOpen, setIsListOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = React.useState(false);
  
  // A simple way to know if this card is on the user list page.
  const isListPage = !!onRemove;

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsListOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleAddToList = async (status: 'Watched' | 'Watching' | 'Plan to Watch') => {
    setIsListOpen(false);

    if (!user) {
      alert('You must be logged in to add items to your list.');
      navigate('/login');
      return;
    }

    // On the User List page, the `type` prop is the source of truth.
    // On other pages, we must derive the type from the API response.
    const dbMediaType = isListPage ? type : getDbMediaType(media.type);

    try {
      const { error } = await supabase
        .from('user_media_list')
        .upsert({
          user_id: user.id,
          media_id: String(media.id),
          media_type: dbMediaType,
          status: status,
        }, {
          onConflict: 'user_id,media_id,media_type'
        });

      if (error) {
        throw error;
      }

      alert(`Successfully added "${title}" to your '${status}' list!`);
    } catch (error: any) {
      console.error('Error adding to list:', error);
      alert(`Failed to update your list. Error: ${error.message}`);
    }
  };
  
  const handleRemoveFromList = async () => {
    setIsListOpen(false);
    if (!user) {
      alert('You must be logged in to manage your list.');
      return;
    }

    if (!window.confirm(`Are you sure you want to remove "${title}" from your list?`)) {
      return;
    }

    // On the User List page, the `type` prop is the reliable source of truth.
    const dbMediaType = type;

    try {
      const { data, error } = await supabase
        .from('user_media_list')
        .delete()
        .eq('user_id', user.id)
        .eq('media_id', String(media.id))
        .eq('media_type', dbMediaType)
        .select(); // Use .select() to get feedback on what was deleted

      if (error) {
        console.error("Supabase delete error:", error);
        throw error;
      }
      
      // If nothing was deleted, it means the query didn't find a match.
      // This check prevents false success messages.
      if (!data || data.length === 0) {
        throw new Error("Could not find the item in your list. It might have already been removed.");
      }

      alert(`Successfully removed "${title}" from your list.`);
      onRemove?.(media.id);

    } catch (error: any) {
      console.error('Error removing from list:', error);
      alert(`Failed to remove from your list. Error: ${error.message}`);
    }
  };

  const stopPropagationAndToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsListOpen(prev => !prev);
  };
  
  const handleStatusClick = (e: React.MouseEvent, status: 'Watched' | 'Watching' | 'Plan to Watch') => {
    e.preventDefault();
    e.stopPropagation();
    handleAddToList(status);
  };

  const getButtonClasses = (buttonStatus: 'Watched' | 'Watching' | 'Plan to Watch') => {
    const baseClasses = "w-full text-left text-sm px-3 py-1.5 rounded-sm transition-colors";
    const currentStatus = (media as any).status;

    if (currentStatus === buttonStatus) {
      return `${baseClasses} bg-accent text-white font-semibold`;
    }
    return `${baseClasses} text-text-secondary hover:bg-background-tertiary hover:text-accent-hover`;
  };

  const isItemOnList = (media as any).status && ['Watching', 'Watched', 'Plan to Watch'].includes((media as any).status);

  return (
    <>
      <div className="relative group" onMouseLeave={() => setIsListOpen(false)}>
        
        <Link to={`/${type}/${media.id}`} className="block group/link">
          <div className="rounded-lg shadow-lg overflow-hidden transition-all duration-300 ease-in-out group-hover/link:shadow-2xl group-hover/link:shadow-accent/20">
            <div className="bg-background-secondary transform transition-all duration-300 ease-in-out group-hover/link:scale-105">
              <div className="relative aspect-[2/3]">
                <img
                  src={media.image}
                  alt={title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                <div className="absolute bottom-0 left-0 p-3">
                  {media.rating && <StarRating score={media.rating / 10} />}
                </div>
              </div>
              <div className="p-3">
                <h3 className="text-md font-semibold text-text-primary truncate group-hover/link:text-accent-hover transition-colors" title={title}>
                  {title}
                </h3>
                <p className="text-sm text-text-muted">{media.type}</p>
              </div>
            </div>
          </div>
        </Link>
        
        <div 
          className="absolute inset-0 bg-background-primary/80 backdrop-blur-sm rounded-lg p-4 flex flex-col justify-end
                    opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out z-10 pointer-events-none"
        >
          <div 
              className="space-y-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 pointer-events-auto"
              ref={dropdownRef}
          >
            <div className="text-xs space-y-1 text-text-primary bg-background-secondary/50 p-2 rounded-md">
                {media.type && <p><strong>Type:</strong> {media.type}</p>}
                {media.status && <p><strong>Status:</strong> {media.status}</p>}
                {media.rating && <p><strong>Score:</strong> {(media.rating / 10).toFixed(1)} / 10</p>}
                {type === 'anime' && media.totalEpisodes ? <p><strong>Episodes:</strong> {media.totalEpisodes}</p> : null}
            </div>
            <div className="flex flex-wrap gap-1 max-h-12 overflow-hidden">
              {media.genres?.slice(0, 3).map(genre => (
                <span key={genre} className="bg-background-tertiary text-text-secondary text-xs px-2 py-0.5 rounded-full">{genre}</span>
              ))}
            </div>

            <div className="relative pt-2">
              <div className="flex gap-2">
                  <button
                      onClick={stopPropagationAndToggle}
                      className="w-full bg-accent text-white py-2 rounded-md font-semibold hover:bg-accent-hover transition-colors flex items-center justify-center gap-2"
                      aria-haspopup="true"
                      aria-expanded={isListOpen}
                  >
                      Add
                      <i className={`ri-arrow-down-s-line transition-transform duration-200 ${isListOpen ? 'rotate-180' : ''}`}></i>
                  </button>
                  <button
                      onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsAnalysisModalOpen(true);
                      }}
                      className="flex-shrink-0 bg-background-tertiary text-text-primary p-2 rounded-md font-semibold hover:bg-accent hover:text-white transition-colors"
                      aria-label="Analyze with AI"
                  >
                      <i className="ri-robot-2-line text-xl"></i>
                  </button>
              </div>
              {isListOpen && (
                <div className="absolute bottom-full left-0 w-full mb-2 bg-background-secondary rounded-md shadow-lg z-20 animate-fade-down p-1 origin-bottom" role="menu">
                  <button onClick={(e) => handleStatusClick(e, 'Watched')} role="menuitem" className={getButtonClasses('Watched')}>Watched</button>
                  <button onClick={(e) => handleStatusClick(e, 'Watching')} role="menuitem" className={getButtonClasses('Watching')}>Watching</button>
                  <button onClick={(e) => handleStatusClick(e, 'Plan to Watch')} role="menuitem" className={getButtonClasses('Plan to Watch')}>Plan to Watch</button>
                  
                  {isItemOnList && (
                    <>
                      <div className="border-t border-background-tertiary my-1"></div>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveFromList();
                        }} 
                        role="menuitem" 
                        className="w-full text-left text-sm px-3 py-1.5 rounded-sm text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                      >
                        Remove from list
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {isAnalysisModalOpen && (
        <AIAnalysisModal
          type={type}
          target={media}
          onClose={() => setIsAnalysisModalOpen(false)}
        />
      )}
    </>
  );
};

export default MediaCard;
