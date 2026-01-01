// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactDOM from 'react-dom';
import { AnimeInfo, MangaInfo, Character, Staff, Recommendation, JikanCharacterData, JikanStaffData, Media } from '../types';
import { getMediaInfo, getJikanCharacters, getJikanStaff } from '../services/jikanService';
import Loader from '../components/Loader';
import Tabs from '../components/Tabs';
import StarRating from '../components/StarRating';
import InfoModal from '../components/CharacterModal';
import AIAnalysisModal from '../components/AIAnalysisModal';


interface DetailPageProps {
  type: 'anime' | 'manga';
}

const getMediaTypeFromRecommendation = (recType: string | undefined): 'anime' | 'manga' | null => {
    if (!recType) return null;
    const upperType = recType.toUpperCase();
    switch (upperType) {
        case 'MANGA':
        case 'NOVEL':
        case 'ONE_SHOT':
            return 'manga';
        case 'ANIME':
        case 'TV':
        case 'TV_SHORT':
        case 'MOVIE':
        case 'SPECIAL':
        case 'OVA':
        case 'ONA':
        case 'MUSIC':
            return 'anime';
        default:
            console.warn(`Unsupported recommendation media type: ${recType}`);
            return null;
    }
};

const DetailPage: React.FC<DetailPageProps> = ({ type }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  // Fix: Used React.useState and React.useEffect after changing to namespace import.
  const [media, setMedia] = React.useState<AnimeInfo | MangaInfo | null>(null);
  const [jikanCharacterData, setJikanCharacterData] = React.useState<JikanCharacterData[]>([]);
  const [jikanStaffData, setJikanStaffData] = React.useState<JikanStaffData[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [showTrailer, setShowTrailer] = React.useState(false);
  const [modalInfo, setModalInfo] = React.useState<{ type: 'character' | 'staff'; id: number } | null>(null);
  const [analysisTarget, setAnalysisTarget] = React.useState<{ type: 'anime' | 'manga' | 'character'; data: Media | Character } | null>(null);


  React.useEffect(() => {
    const fetchMedia = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      setJikanCharacterData([]);
      setJikanStaffData([]);
      try {
        const response = await getMediaInfo(type, id);
        setMedia(response);
      } catch (err) {
        setError('Failed to load details. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMedia();
    window.scrollTo(0, 0);
  }, [id, type]);

  React.useEffect(() => {
    const fetchJikanImages = async () => {
      if (media?.malId) {
        try {
          // Fetch supplementary data from Jikan for better images
          const [charRes, staffRes] = await Promise.all([
            getJikanCharacters(type, media.malId),
            getJikanStaff(type, media.malId),
          ]);
          setJikanCharacterData(charRes.data);
          setJikanStaffData(staffRes.data);
        } catch (jikanError) {
          console.warn("Could not fetch supplementary image data from Jikan API. Falling back to default images.", jikanError);
        }
      }
    };
    if (media) {
      fetchJikanImages();
    }
  }, [media, type]);

  React.useEffect(() => {
    if (!loading && media) {
      const contextDetail = {
        page: `Detail: ${media.title.romaji}`,
        content: {
          title: media.title.romaji,
          type: media.type,
          status: media.status,
          genres: media.genres,
          description: media.description?.replace(/<[^>]*>?/gm, '').substring(0, 200) + '...', // truncate to avoid huge prompts
          characters: (media.characters || []).slice(0, 5).map(c => c.name.full),
          staff: (media.staff || []).slice(0, 5).map(s => s.name.full)
        }
      };
      const event = new CustomEvent('animaa-verse:context-update', { detail: contextDetail });
      window.dispatchEvent(event);
    }
  }, [loading, media]);

  const openModal = (modalType: 'character' | 'staff', entityId: number) => {
    setModalInfo({ type: modalType, id: entityId });
  };
  const closeModal = () => {
    setModalInfo(null);
  };


  if (loading) return <Loader />;
  if (error) return <p className="text-center text-red-500">{error}</p>;
  if (!media) return <p className="text-center">No data available.</p>;

  const title = media.title.romaji || media.title.english || media.title.native;

  // Create a combined list of staff and voice actors, ensuring no duplicates.
  const staffMap = new Map<number, Staff>();

  // Add regular staff first to prioritize their specific roles
  media.staff?.forEach(s => {
    if (s.id) staffMap.set(s.id, s);
  });

  // Extract and add voice actors if they aren't already in the staff list
  media.characters?.forEach(character => {
    character.voiceActors?.forEach(va => {
      if (va.id && !staffMap.has(va.id)) {
        staffMap.set(va.id, {
          id: va.id,
          name: { full: va.name.full, native: va.name.native },
          image: va.image,
          role: 'Voice Actor'
        });
      }
    });
  });

  const combinedStaff = Array.from(staffMap.values());

  const tabs = [
    { label: 'Overview', content: <OverviewTab media={media} type={type} /> },
    { label: 'Characters', content: <CharactersTab characters={media.characters} jikanData={jikanCharacterData} onCharacterClick={(charId) => openModal('character', charId)} onStaffClick={(staffId) => openModal('staff', staffId)} onAnalyzeCharacter={(char) => setAnalysisTarget({ type: 'character', data: char })} /> },
    { label: 'Staff', content: <StaffTab staff={combinedStaff} jikanData={jikanStaffData} onStaffClick={(staffId) => openModal('staff', staffId)} /> },
  ];
  
  return (
    <>
      <div className="space-y-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-text-secondary hover:text-accent-hover transition-colors duration-200 relative z-20"
        >
          <i className="ri-arrow-left-s-line text-xl"></i>
          <span>Go Back</span>
        </button>
        <header>
          <div className="relative h-[40vh] md:h-[50vh] rounded-2xl overflow-hidden -mx-4 -mt-8">
            <img
              src={media.cover}
              alt={title}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background-primary via-transparent"></div>
          </div>
          <div className="container mx-auto px-4 md:px-8 -mt-24 relative z-10 flex flex-col md:flex-row items-end gap-6">
              <div className="w-48 h-64 rounded-lg overflow-hidden shadow-2xl flex-shrink-0">
                  <img src={media.image} alt={title} className="w-full h-full object-cover"/>
              </div>
              <div className="flex-1">
                  <h1 className="text-4xl font-bold text-text-primary drop-shadow-lg">{title}</h1>
                  <p className="text-lg text-text-secondary">{media.title.english}</p>
                   <div className="flex flex-wrap items-center gap-4 mt-2">
                      {media.rating && <StarRating score={media.rating / 10} />}
                      <span className="text-text-muted">Popularity: #{media.popularity}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-4">
                    {type === 'anime' && media.trailer?.id && (
                      <button
                        onClick={() => setShowTrailer(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-full hover:bg-accent-hover transition-colors duration-300 shadow-lg text-lg"
                        aria-label="Watch trailer"
                      >
                        <i className="ri-play-circle-line"></i>
                        <span>Watch Trailer</span>
                      </button>
                    )}
                    {type === 'anime' && (
                      <Link
                        to={`/watch/anime/${media.id}`}
                        className="flex items-center gap-2 px-4 py-2 bg-accent-action-watch text-white rounded-full hover:opacity-90 transition-opacity duration-300 shadow-lg text-lg"
                        aria-label="Watch Now"
                      >
                        <i className="ri-eye-line"></i>
                        <span>Watch Now</span>
                      </Link>
                    )}
                     {type === 'manga' && (
                        <Link
                          to={`/read/manga/${media.id}`}
                          className="flex items-center gap-2 px-4 py-2 bg-accent-action-read text-white rounded-full hover:opacity-90 transition-opacity duration-300 shadow-lg text-lg"
                          aria-label="Read Now"
                        >
                          <i className="ri-book-open-line"></i>
                          <span>Read Now</span>
                        </Link>
                      )}
                      <button
                        onClick={() => setAnalysisTarget({ type, data: media })}
                        className="flex items-center gap-2 px-4 py-2 bg-background-tertiary text-text-primary rounded-full hover:bg-accent hover:text-white transition-colors duration-300 shadow-lg text-lg"
                        aria-label="Analyze with AI"
                      >
                          <i className="ri-robot-2-line"></i>
                          <span>Analyze</span>
                      </button>
                  </div>
              </div>
          </div>
        </header>
        
        <main className="container mx-auto px-4 md:px-8 mt-8">
          <Tabs tabs={tabs} />
        </main>
      </div>
       {showTrailer && type === 'anime' && media.trailer?.id && (
        <TrailerModal 
          trailerId={media.trailer.id} 
          title={title} 
          onClose={() => setShowTrailer(false)} 
        />
      )}
       {modalInfo && (
        <InfoModal
          type={modalInfo.type}
          id={modalInfo.id}
          onClose={closeModal}
        />
      )}
      {analysisTarget && (
        <AIAnalysisModal
          type={analysisTarget.type}
          target={analysisTarget.data}
          onClose={() => setAnalysisTarget(null)}
        />
      )}
    </>
  );
};


const TrailerModal: React.FC<{ trailerId: string; title: string; onClose: () => void }> = ({ trailerId, title, onClose }) => {
  // Fix: Used React.useRef and React.useEffect after changing to namespace import.
  const modalRef = React.useRef<HTMLDivElement>(null);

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

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div ref={modalRef} className="bg-background-primary rounded-xl shadow-2xl w-full max-w-4xl" role="dialog" aria-modal="true">
        <div className="flex justify-between items-center p-4 border-b border-background-tertiary">
          <h3 className="text-lg font-semibold text-text-primary">{title} - Trailer</h3>
          <button onClick={onClose} aria-label="Close modal" className="text-text-muted hover:text-text-primary transition-colors text-2xl">
            <i className="ri-close-line"></i>
          </button>
        </div>
        <div className="p-1 aspect-video">
          <iframe
            className="w-full h-full rounded-b-lg"
            src={`https://www.youtube.com/embed/${trailerId}?autoplay=1&rel=0`}
            title={`${title} YouTube trailer`}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          ></iframe>
        </div>
      </div>
    </div>,
    document.getElementById('root')!
  );
};

const OverviewTab: React.FC<{ media: AnimeInfo | MangaInfo, type: 'anime' | 'manga' }> = ({ media, type }) => {
    const recommendations = media.recommendations;
    // Fix: Used React.useRef, React.useState, React.useCallback, React.useEffect after changing to namespace import.
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = React.useState(false);
    const [canScrollRight, setCanScrollRight] = React.useState(false);

    const checkButtons = React.useCallback(() => {
      const el = scrollRef.current;
      if (el) {
        const isAtEnd = el.scrollWidth - el.scrollLeft - el.clientWidth < 1;
        setCanScrollLeft(el.scrollLeft > 0);
        setCanScrollRight(!isAtEnd && el.scrollWidth > el.clientWidth);
      }
    }, []);

    React.useEffect(() => {
        const el = scrollRef.current;
        if (el) {
            checkButtons();
            el.addEventListener('scroll', checkButtons, { passive: true });
            window.addEventListener('resize', checkButtons);
        }
        return () => {
            if (el) {
                el.removeEventListener('scroll', checkButtons);
                window.removeEventListener('resize', checkButtons);
            }
        };
    }, [checkButtons, recommendations]);

    const scroll = (direction: 'left' | 'right') => {
      const el = scrollRef.current;
      if (el) {
        const scrollAmount = el.clientWidth * 0.7;
        el.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
      }
    };

    const infoItems = [
        { label: 'Type', value: media.type },
        { label: 'Status', value: media.status },
        { label: 'Score', value: media.rating ? `${media.rating}%` : 'N/A' },
        type === 'anime' && { label: 'Episodes', value: (media as AnimeInfo).totalEpisodes },
        type === 'manga' && { label: 'Volumes', value: (media as MangaInfo).volumes },
        { label: 'Genres', value: media.genres.join(', ') },
    ].filter(item => item && item.value);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3 space-y-6">
                <div>
                    <h2 className="text-2xl font-bold mb-3">Synopsis</h2>
                    <p className="text-text-secondary leading-relaxed" dangerouslySetInnerHTML={{ __html: media.description || 'No synopsis available.' }}></p>
                </div>
            </div>
            <aside className="space-y-4">
                <h3 className="text-xl font-semibold mb-2 text-accent-hover">Details</h3>
                <div className="bg-background-secondary p-4 rounded-lg">
                    {infoItems.map(item => item && (
                         <div key={item.label} className="text-sm mb-2">
                             <span className="font-semibold text-text-primary">{item.label}: </span>
                             <span className="text-text-muted">{item.value}</span>
                         </div>
                    ))}
                </div>
            </aside>
             {recommendations && recommendations.length > 0 && (
                 <div className="lg:col-span-4 mt-8">
                     <h2 className="text-2xl font-bold mb-4">Recommendations</h2>
                     <div className="relative group/recs">
                         {canScrollLeft && (
                            <button
                              onClick={() => scroll('left')}
                              aria-label="Scroll left"
                              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-background-primary/50 hover:bg-accent transition-all duration-300 rounded-full p-2 text-text-primary hover:text-white ml-2 opacity-0 group-hover/recs:opacity-100 hidden md:flex items-center justify-center text-2xl"
                            >
                              <i className="ri-arrow-left-s-line"></i>
                            </button>
                         )}
                         <div ref={scrollRef} className="flex space-x-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
                            {recommendations.map(rec => {
                                const recType = getMediaTypeFromRecommendation(rec.type);
                                if (!recType) return null;
                                return (
                                <Link to={`/${recType}/${rec.id}`} key={rec.id} className="block w-40 flex-shrink-0 group/rec">
                                    <img src={rec.image} alt={rec.title.romaji} className="w-full h-56 object-cover rounded-lg shadow-md transition-transform duration-300 group-hover/rec:scale-105"/>
                                    <p className="mt-2 text-sm text-text-primary truncate group-hover/rec:text-accent-hover transition-colors">{rec.title.romaji}</p>
                                </Link>
                                )
                            })}
                         </div>
                         {canScrollRight && (
                            <button 
                                onClick={() => scroll('right')}
                                aria-label="Scroll right"
                                className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-background-primary/50 hover:bg-accent transition-all duration-300 rounded-full p-2 text-text-primary hover:text-white mr-2 opacity-0 group-hover/recs:opacity-100 hidden md:flex items-center justify-center text-2xl"
                            >
                                <i className="ri-arrow-right-s-line"></i>
                            </button>
                         )}
                     </div>
                 </div>
             )}
        </div>
    );
};

const CharactersTab: React.FC<{
  characters: Character[];
  jikanData: JikanCharacterData[];
  onCharacterClick: (id: number) => void;
  onStaffClick: (id: number) => void;
  onAnalyzeCharacter: (character: Character) => void;
}> = ({ characters, jikanData, onCharacterClick, onStaffClick, onAnalyzeCharacter }) => {
  if (!characters || characters.length === 0) return <p>No character information available.</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {characters.map(char => {
        const jikanChar = jikanData.find(jc => jc.character.mal_id === char.id);
        const imageUrl = jikanChar?.character.images.jpg.image_url || char.image;
        const voiceActor = char.voiceActors.find(va => va.language === 'Japanese');
        const jikanVA = voiceActor && jikanChar?.voice_actors.find(jva => jva.person.mal_id === voiceActor.id);
        const vaImageUrl = voiceActor ? (jikanVA?.person.images.jpg.image_url || voiceActor.image) : undefined;
        
        return (
          <div key={char.id} className="bg-background-secondary rounded-lg p-3 flex gap-4 items-start shadow-md">
            <div className="flex-shrink-0">
              <button onClick={() => onCharacterClick(char.id)} className="block group">
                <img src={imageUrl} alt={char.name.full} className="w-20 h-28 object-cover rounded-md transition-transform duration-300 group-hover:scale-105" />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                  <div>
                      <button onClick={() => onCharacterClick(char.id)} className="text-lg font-semibold text-text-primary hover:text-accent-hover text-left transition-colors">{char.name.full}</button>
                      <p className="text-sm text-text-muted">{char.role}</p>
                  </div>
                  <button
                      onClick={() => onAnalyzeCharacter(char)}
                      className="flex-shrink-0 text-text-muted p-1 rounded-full hover:bg-background-tertiary hover:text-accent transition-colors text-lg"
                      aria-label={`Analyze ${char.name.full}`}
                  >
                      <i className="ri-robot-2-line"></i>
                  </button>
              </div>
            </div>
            {voiceActor && (
              <div className="flex-shrink-0 text-right min-w-0">
                <button onClick={() => onStaffClick(voiceActor.id)} className="text-lg font-semibold text-text-primary hover:text-accent-hover text-right transition-colors truncate">{voiceActor.name.full}</button>
                <p className="text-sm text-text-muted">Japanese VA</p>
                {vaImageUrl && 
                <button onClick={() => onStaffClick(voiceActor.id)} className="block ml-auto mt-1 group">
                    <img src={vaImageUrl} alt={voiceActor.name.full} className="w-20 h-28 object-cover rounded-md transition-transform duration-300 group-hover:scale-105" />
                </button>
                }
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const StaffTab: React.FC<{
  staff: Staff[];
  jikanData: JikanStaffData[];
  onStaffClick: (id: number) => void;
}> = ({ staff, jikanData, onStaffClick }) => {
  if (!staff || staff.length === 0) return <p>No staff information available.</p>;
  
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {staff.map(s => {
        const jikanStaff = jikanData.find(js => js.person.mal_id === s.id);
        const imageUrl = jikanStaff?.person.images.jpg.image_url || s.image;

        return (
          <div key={`${s.id}-${s.role}`} className="text-center">
            <button onClick={() => onStaffClick(s.id)} className="block group w-full">
              <img src={imageUrl} alt={s.name.full} className="w-full aspect-[2/3] object-cover rounded-lg shadow-md transition-transform duration-300 group-hover:scale-105" />
            </button>
            <button onClick={() => onStaffClick(s.id)} className="mt-2 text-md font-semibold text-text-primary hover:text-accent-hover transition-colors truncate w-full">{s.name.full}</button>
            <p className="text-sm text-text-muted">{s.role}</p>
          </div>
        );
      })}
    </div>
  );
};

export default DetailPage;