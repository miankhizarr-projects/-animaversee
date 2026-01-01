// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../utils/supabase';
import { Media } from '../types';
import { getMediaInfo } from '../services/jikanService';
import Loader from '../components/Loader';
import MediaCarousel from '../components/MediaCarousel';

interface UserMedia extends Media {
    status: 'Watching' | 'Watched' | 'Plan to Watch';
}

const getMediaTypeFromApi = (apiType: 'ANIME' | 'MANGA' | string): 'Anime' | 'Manga' => {
    if (!apiType) return 'Anime'; // Default case, should be rare
    const upperType = apiType.toUpperCase();
    switch (upperType) {
        case 'MANGA':
        case 'NOVEL':
        case 'ONE_SHOT':
            return 'Manga';
        // All other types from AniList are considered anime-related
        case 'ANIME':
        case 'TV':
        case 'TV_SHORT':
        case 'MOVIE':
        case 'SPECIAL':
        case 'OVA':
        case 'ONA':
        case 'MUSIC':
        default:
            return 'Anime';
    }
};


const UserListPage: React.FC = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    
    // Fix: Used React.useState and React.useEffect after changing to namespace import.
    const [lists, setLists] = React.useState<{ [key: string]: UserMedia[] }>({});
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
        }
    }, [user, authLoading, navigate]);

    React.useEffect(() => {
        const fetchUserList = async () => {
            if (!user) return;

            setLoading(true);
            setError(null);
            try {
                const { data: listItems, error: listError } = await supabase
                    .from('user_media_list')
                    .select('media_id, media_type, status')
                    .eq('user_id', user.id);

                if (listError) throw listError;
                if (!listItems || listItems.length === 0) {
                    setLists({});
                    return;
                }

                // Fetch details for each item in parallel
                const mediaDetailsPromises = listItems.map(item => 
                    getMediaInfo(item.media_type as 'anime' | 'manga', item.media_id)
                );
                
                const mediaDetailsResults = await Promise.allSettled(mediaDetailsPromises);

                const combinedList: UserMedia[] = [];
                mediaDetailsResults.forEach((result, index) => {
                    if (result.status === 'fulfilled') {
                        combinedList.push({
                            ...result.value,
                            status: listItems[index].status as UserMedia['status'],
                        });
                    } else {
                        console.warn(`Could not fetch details for media_id: ${listItems[index].media_id}`, result.reason);
                    }
                });

                // Group the fetched media by status and type
                const groupedLists = combinedList.reduce((acc, item) => {
                    const mediaType = getMediaTypeFromApi(item.type);
                    const key = `${item.status} ${mediaType}`;
                    if (!acc[key]) {
                        acc[key] = [];
                    }
                    acc[key].push(item);
                    return acc;
                }, {} as { [key: string]: UserMedia[] });

                setLists(groupedLists);

            } catch (err: any) {
                console.error(err);
                setError('Failed to load your list. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchUserList();
        }
    }, [user]);
    
    const handleRemoveItem = (removedMediaId: string) => {
        setLists(currentLists => {
            const newLists: { [key: string]: UserMedia[] } = {};
            // Iterate over each list (e.g., 'Watching Anime')
            for (const key in currentLists) {
                // Filter out the item with the matching ID
                newLists[key] = currentLists[key].filter(item => item.id !== removedMediaId);
            }
            return newLists;
        });
    };

    if (loading || authLoading) {
        return <Loader />;
    }

    if (error) {
        return <p className="text-center text-red-500 py-20">{error}</p>;
    }
    
    const listKeys = Object.keys(lists);
    const hasItems = listKeys.some(key => lists[key].length > 0);

    return (
        <div className="space-y-12">
            <h1 className="text-4xl font-bold text-text-primary border-b-2 border-background-tertiary pb-4">
                My List
            </h1>

            {!hasItems ? (
                <div className="text-center py-20">
                    <h2 className="text-2xl font-semibold text-text-secondary">Your list is empty!</h2>
                    <p className="text-text-muted mt-2">Start by finding an anime or manga and adding it to your list.</p>
                    <Link to="/" className="mt-6 inline-block bg-accent text-white font-bold py-2 px-4 rounded-lg hover:bg-accent-hover transition-colors">
                        Discover More
                    </Link>
                </div>
            ) : (
                // Order of display
                ['Watching Anime', 'Watching Manga', 'Plan to Watch Anime', 'Plan to Watch Manga', 'Watched Anime', 'Watched Manga'].map(key => {
                    if (lists[key] && lists[key].length > 0) {
                        const type = key.includes('Anime') ? 'anime' : 'manga';
                        return <MediaCarousel key={key} title={key} media={lists[key]} type={type} onRemove={handleRemoveItem} />;
                    }
                    return null;
                })
            )}
        </div>
    );
};

export default UserListPage;
