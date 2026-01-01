// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AnimeInfo, AnimePaheEpisode, StreamSource } from '../types';
import { getMediaInfo, searchAnimePahe, getAnimePaheEpisodes, getAnimePaheStreamSources } from '../services/jikanService';
import Loader from '../components/Loader';

const CORS_PROXY = 'https://anime-cors-proxy.mypcaccc01.workers.dev/proxy';

// This is to make Hls available in the window scope
declare global {
  interface Window { Hls: any; }
}

const VideoPlayerPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    // Fix: Used React.useRef, React.useState, React.useEffect after changing to namespace import.
    const videoRef = React.useRef<HTMLVideoElement>(null);
    const hlsRef = React.useRef<any>(null);

    const [animeInfo, setAnimeInfo] = React.useState<AnimeInfo | null>(null);
    const [episodes, setEpisodes] = React.useState<AnimePaheEpisode[]>([]);
    const [currentEpisode, setCurrentEpisode] = React.useState<AnimePaheEpisode | null>(null);
    const [streamSources, setStreamSources] = React.useState<StreamSource[]>([]);
    const [selectedSource, setSelectedSource] = React.useState<StreamSource | null>(null);
    
    const [loading, setLoading] = React.useState(true);
    const [streamLoading, setStreamLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const fetchAllData = async () => {
            if (!id) return;
            setLoading(true);
            setError(null);
            try {
                // 1. Get AniList info to find the title
                const anilistData = await getMediaInfo('anime', id);
                setAnimeInfo(anilistData);
                const title = anilistData.title.romaji || anilistData.title.english;
                if (!title) throw new Error("Anime title not found.");

                // 2. Search on AnimePahe with the title
                const searchResults = await searchAnimePahe(title);
                const bestMatch = searchResults.results[0]; // Assume first result is the best
                if (!bestMatch) throw new Error("Could not find the anime on the streaming provider.");

                // 3. Get episode list from AnimePahe
                const paheInfo = await getAnimePaheEpisodes(bestMatch.id);
                setEpisodes(paheInfo.episodes);
                
                // 4. Set the first episode as current
                if (paheInfo.episodes.length > 0) {
                    setCurrentEpisode(paheInfo.episodes[0]);
                }

            } catch (err: any) {
                setError(err.message || 'Failed to load anime data.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchAllData();
    }, [id]);

    React.useEffect(() => {
        const fetchStream = async () => {
            if (!currentEpisode) return;
            setStreamLoading(true);
            setSelectedSource(null);
            setStreamSources([]);
            try {
                const streamData = await getAnimePaheStreamSources(currentEpisode.id);
                // Sort sources by quality
                const sortedSources = streamData.sources.sort((a, b) => parseInt(b.quality) - parseInt(a.quality));
                setStreamSources(sortedSources);
                if (sortedSources.length > 0) {
                    setSelectedSource(sortedSources[0]); // Default to highest quality
                }
            } catch (err) {
                console.error("Failed to get stream sources:", err);
            } finally {
                setStreamLoading(false);
            }
        };

        fetchStream();
    }, [currentEpisode]);

    React.useEffect(() => {
        if (selectedSource && videoRef.current) {
            const video = videoRef.current;
            const proxiedUrl = `${CORS_PROXY}?url=${encodeURIComponent(selectedSource.url)}`;

            if (window.Hls && window.Hls.isSupported()) {
                if (hlsRef.current) {
                    hlsRef.current.destroy();
                }
                const hls = new window.Hls();
                hlsRef.current = hls;
                hls.loadSource(proxiedUrl);
                hls.attachMedia(video);
                hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
                    video.play().catch(e => console.error("Autoplay was prevented:", e));
                });
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = proxiedUrl;
                video.addEventListener('loadedmetadata', () => {
                     video.play().catch(e => console.error("Autoplay was prevented:", e));
                });
            }
        }

        return () => {
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
        };
    }, [selectedSource]);

    if (loading) return <Loader />;
    if (error) return <p className="text-center text-red-500 py-20">{error}</p>;
    if (!animeInfo) return <p className="text-center py-20">Anime not found.</p>;
    
    const title = animeInfo.title.romaji || animeInfo.title.english;

    return (
        <div className="max-w-full mx-auto -my-4">
             <button
                onClick={() => navigate(-1)}
                className="mb-4 inline-flex items-center gap-2 text-text-secondary hover:text-accent-hover transition-colors duration-200 relative z-20"
            >
                <i className="ri-arrow-left-s-line text-xl"></i>
                <span>Go Back</span>
            </button>
            <nav className="text-sm text-text-muted mb-4" aria-label="Breadcrumb">
                <ol className="list-none p-0 inline-flex items-center">
                    <li className="flex items-center">
                        <Link to="/" className="hover:text-accent-hover">Home</Link>
                        <i className="ri-arrow-right-s-line mx-2"></i>
                    </li>
                     <li className="flex items-center">
                        <Link to={`/anime/${id}`} className="hover:text-accent-hover truncate max-w-xs">{title}</Link>
                         <i className="ri-arrow-right-s-line mx-2"></i>
                    </li>
                    <li className="text-text-secondary">
                        Episode {currentEpisode?.number || '...'}
                    </li>
                </ol>
            </nav>

            <div className="flex flex-col lg:flex-row gap-4">
                {/* Left Sidebar - Episode List */}
                <div className="w-full lg:w-64 xl:w-80 flex-shrink-0 bg-background-secondary rounded-lg p-3 h-64 lg:h-[70vh] overflow-y-auto scrollbar-hide">
                    <h3 className="text-lg font-bold text-text-primary mb-3">List of episodes:</h3>
                     <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-2">
                        {episodes.map(ep => (
                            <button
                                key={ep.id}
                                onClick={() => setCurrentEpisode(ep)}
                                className={`p-2 rounded-md text-center text-sm transition-colors duration-200 ${
                                    currentEpisode?.id === ep.id
                                        ? 'bg-accent-action-watch text-white font-semibold'
                                        : 'bg-background-tertiary text-text-secondary hover:bg-accent-action-watch/80 hover:text-white'
                                }`}
                            >
                                {ep.number}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Center - Video Player & Controls */}
                <div className="flex-grow bg-background-secondary rounded-lg">
                    <div className="aspect-video bg-black rounded-t-lg">
                        <video ref={videoRef} className="w-full h-full" controls />
                    </div>
                    <div className="p-4">
                        <h2 className="text-xl font-bold text-text-primary">
                            {title} - Episode {currentEpisode?.number}
                        </h2>
                        <div className="mt-4">
                            <h3 className="text-sm font-semibold text-text-muted mb-2">Quality:</h3>
                            {streamLoading ? <div className="h-8"><Loader /></div> : 
                            <div className="flex flex-wrap gap-2">
                                {streamSources.map(source => (
                                    <button
                                        key={source.quality}
                                        onClick={() => setSelectedSource(source)}
                                        className={`px-3 py-1 text-sm rounded-md transition-colors ${
                                            selectedSource?.quality === source.quality
                                            ? 'bg-accent-action-watch text-white font-semibold'
                                            : 'bg-background-tertiary text-text-secondary hover:bg-accent-action-watch/80'
                                        }`}
                                    >
                                        {source.quality}p
                                    </button>
                                ))}
                                {streamSources.length === 0 && <p className="text-sm text-text-muted">No sources found for this episode.</p>}
                            </div>
                            }
                        </div>
                    </div>
                </div>

                {/* Right Sidebar - Anime Info */}
                <div className="w-full lg:w-64 xl:w-80 flex-shrink-0 bg-background-secondary rounded-lg p-4 hidden xl:block h-fit">
                    <img src={animeInfo.image} alt={title} className="w-full h-auto object-cover rounded-md mb-4"/>
                    <h3 className="text-lg font-bold text-text-primary mb-2">{title}</h3>
                    <div className="flex flex-wrap gap-2 mb-3">
                        {animeInfo.genres.slice(0, 3).map(genre => (
                            <span key={genre} className="text-xs bg-background-tertiary text-text-secondary px-2 py-1 rounded-full">{genre}</span>
                        ))}
                    </div>
                    <p 
                        className="text-sm text-text-muted leading-relaxed line-clamp-5"
                        dangerouslySetInnerHTML={{ __html: animeInfo.description || '' }}
                    ></p>
                </div>
            </div>
        </div>
    );
};

export default VideoPlayerPage;
