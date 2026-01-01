// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import ReactDOM from 'react-dom';
import { CharacterDetails, StaffDetails } from '../types';
import { getCharacterDetails, getStaffDetails } from '../services/jikanService';
import Loader from './Loader';
import { Link } from 'react-router-dom';

interface InfoModalProps {
  type: 'character' | 'staff';
  id: number;
  onClose: () => void;
}

interface UnifiedMedia {
  id: number;
  title: string;
  image: string;
  role: string;
  type: string;
}

const InfoModal: React.FC<InfoModalProps> = ({ type, id, onClose }) => {
  // Fix: Used React.useState, React.useRef, React.useEffect after changing to namespace import.
  const [data, setData] = React.useState<CharacterDetails | StaffDetails | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const modalRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      setData(null);
      try {
        let response;
        if (type === 'character') {
          response = await getCharacterDetails(id);
        } else {
          response = await getStaffDetails(id);
        }
        setData(response);
      } catch (err) {
        setError(`Failed to load details for ${type}. Please try again.`);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, type]);

  React.useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('mousedown', handleClickOutside);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeydown);
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);
  
  const mapMediaType = (mediaType: string) => {
    switch(mediaType) {
        case 'ANIME':
        case 'ONA':
        case 'OVA':
        case 'SPECIAL':
        case 'MOVIE':
        case 'TV':
            return 'anime';
        case 'MANGA':
        case 'NOVEL':
        case 'ONE_SHOT':
            return 'manga';
        default:
            return 'anime';
    }
  }

  const capitalize = (s: string) => {
    if (typeof s !== 'string') return ''
    return s.charAt(0).toUpperCase() + s.slice(1)
  }

  const renderContent = () => {
    if (loading) return <div className="h-96 flex items-center justify-center"><Loader /></div>;
    if (error) return <p className="text-center text-red-500 py-20">{error}</p>;
    if (!data) return <p className="text-center py-20">No data available.</p>;

    const name = data.name.full;
    const image = type === 'character' ? (data as CharacterDetails).image : (data as StaffDetails).image.large;
    const description = data.description;
    
    let relatedMedia: UnifiedMedia[] = [];

    if (type === 'character' && (data as CharacterDetails).relations) {
        relatedMedia = (data as CharacterDetails).relations.map(rel => ({
            id: rel.id,
            title: rel.title.romaji,
            image: rel.image,
            role: rel.role,
            type: rel.type
        }));
    } else if (type === 'staff' && (data as StaffDetails).roles) {
        relatedMedia = (data as StaffDetails).roles.map(role => ({
            id: role.id,
            title: role.title.romaji,
            image: role.image.large,
            role: '', // Role is not provided per media item in this data structure
            type: role.type
        }));
    }

    return (
      <>
        <div className="flex flex-col md:flex-row gap-6 p-6">
          <img src={image} alt={name} className="w-32 h-48 object-cover rounded-lg flex-shrink-0 mx-auto md:mx-0" />
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-bold text-accent-hover">{name}</h2>
            {(type === 'staff' && (data as StaffDetails).siteUrl) && (
              <a 
                href={(data as StaffDetails).siteUrl!} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-accent hover:underline text-sm inline-flex items-center gap-1 mt-1"
              >
                Official Site 
                <i className="ri-external-link-line"></i>
              </a>
            )}

            {type === 'character' && (
                <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 text-sm text-text-secondary">
                    {(data as CharacterDetails).gender && <div><strong className="font-semibold text-text-primary">Gender:</strong> {(data as CharacterDetails).gender}</div>}
                    {(data as CharacterDetails).age && <div><strong className="font-semibold text-text-primary">Age:</strong> {(data as CharacterDetails).age}</div>}
                    {(data as CharacterDetails).height && <div><strong className="font-semibold text-text-primary">Height:</strong> {(data as CharacterDetails).height}</div>}
                    {(data as CharacterDetails).bloodType && <div><strong className="font-semibold text-text-primary">Blood Type:</strong> {(data as CharacterDetails).bloodType}</div>}
                    {(data as CharacterDetails).dateOfBirth?.month && (data as CharacterDetails).dateOfBirth?.day && 
                        <div>
                        <strong className="font-semibold text-text-primary">Birthday:</strong> 
                        {` ${new Date(0, (data as CharacterDetails).dateOfBirth.month! - 1).toLocaleString('default', { month: 'long' })} ${(data as CharacterDetails).dateOfBirth.day}`}
                        </div> 
                    }
                </div>
            )}
            
            <div 
              className="mt-4 text-text-secondary leading-relaxed max-h-40 overflow-y-auto pr-2 text-sm scrollbar-hide"
              dangerouslySetInnerHTML={{ __html: description?.trim().replace(/~/g, '').replace(/\n/g, '<br />') || 'No description available.' }}
            ></div>
          </div>
        </div>
        
        {relatedMedia.length > 0 && (
          <div className="p-6 border-t border-background-tertiary">
            <h3 className="text-xl font-semibold mb-4 text-text-primary">
              {type === 'character' ? 'Appearances' : 'Known For'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {relatedMedia.slice(0, 8).map(media => {
                return (
                  <Link 
                    to={`/${mapMediaType(media.type)}/${media.id}`}
                    key={`${media.id}-${media.role}-${Math.random()}`}
                    className="group"
                    onClick={onClose} // Close current modal when navigating
                  >
                    <img 
                      src={media.image} 
                      alt={media.title} 
                      className="w-full aspect-[2/3] object-cover rounded-md mb-2 transition-transform duration-300 group-hover:scale-105"
                    />
                    <p className="text-sm text-text-secondary truncate group-hover:text-accent-hover">{media.title}</p>
                    {media.role && <p className="text-xs text-text-muted">{capitalize(media.role.toLowerCase().replace(/_/g, ' '))}</p>}
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </>
    );
  }

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[70] flex items-center justify-center p-4 animate-fade-in">
      <div 
        ref={modalRef} 
        className="bg-background-secondary rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col" 
        role="dialog" 
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="flex justify-between items-center p-4 border-b border-background-tertiary flex-shrink-0">
          <h3 id="modal-title" className="text-lg font-semibold text-text-primary capitalize">{type} Details</h3>
          <button onClick={onClose} aria-label="Close modal" className="text-text-muted hover:text-text-primary transition-colors text-2xl">
            <i className="ri-close-line"></i>
          </button>
        </div>
        <div className="overflow-y-auto scrollbar-hide">
          {renderContent()}
        </div>
      </div>
    </div>,
    document.getElementById('root')!
  );
};

export default InfoModal;
