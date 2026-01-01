// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { Media } from '../types';
import { getTrendingAnime, getPopularAnime, getRecentAnime, getTrendingManga, getPopularManga, getRecentManga } from '../services/jikanService';
import Loader from '../components/Loader';
import MediaCarousel from '../components/MediaCarousel';
import { Link } from 'react-router-dom';


const HomePage: React.FC = () => {
  // Fix: Used React.useState and React.useEffect after changing to namespace import.
  const [trendingAnime, setTrendingAnime] = React.useState<Media[]>([]);
  const [popularAnime, setPopularAnime] = React.useState<Media[]>([]);
  const [recentAnime, setRecentAnime] = React.useState<Media[]>([]);
  const [trendingManga, setTrendingManga] = React.useState<Media[]>([]);
  const [popularManga, setPopularManga] = React.useState<Media[]>([]);
  const [recentManga, setRecentManga] = React.useState<Media[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [currentHeroIndex, setCurrentHeroIndex] = React.useState(0);

  React.useEffect(() => {
    const fetchHomePageData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [
          trendingAnimeRes,
          popularAnimeRes,
          recentAnimeRes,
          trendingMangaRes,
          popularMangaRes,
          recentMangaRes
        ] = await Promise.all([
          getTrendingAnime(),
          getPopularAnime(),
          getRecentAnime(),
          getTrendingManga(),
          getPopularManga(),
          getRecentManga(),
        ]);
        
        setTrendingAnime(trendingAnimeRes.results);
        setPopularAnime(popularAnimeRes.results);
        setRecentAnime(recentAnimeRes.results);
        setTrendingManga(trendingMangaRes.results);
        setPopularManga(popularMangaRes.results);
        setRecentManga(recentMangaRes.results);
      } catch (err) {
        setError('Failed to load data. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomePageData();
  }, []);

  const heroAnime = trendingAnime.slice(0, 5);

  React.useEffect(() => {
    if (heroAnime.length > 1) {
      const timer = setInterval(() => {
        setCurrentHeroIndex((prevIndex) => (prevIndex + 1) % heroAnime.length);
      }, 7000); // Change every 7 seconds
      return () => clearInterval(timer);
    }
  }, [heroAnime.length]);

  React.useEffect(() => {
    if (!loading && trendingAnime.length > 0) {
      const contextDetail = {
        page: 'Home',
        sections: [
          { title: 'Trending Anime', items: trendingAnime.map(i => i.title.romaji).slice(0, 5) },
          { title: 'Popular Anime', items: popularAnime.map(i => i.title.romaji).slice(0, 5) },
          { title: 'Recently Updated Anime', items: recentAnime.map(i => i.title.romaji).slice(0, 5) },
          { title: 'Trending Manga', items: trendingManga.map(i => i.title.romaji).slice(0, 5) },
          { title: 'Popular Manga', items: popularManga.map(i => i.title.romaji).slice(0, 5) },
          { title: 'Recently Updated Manga', items: recentManga.map(i => i.title.romaji).slice(0, 5) },
        ]
      };
      const event = new CustomEvent('animaa-verse:context-update', { detail: contextDetail });
      window.dispatchEvent(event);
    }
  }, [loading, trendingAnime, popularAnime, recentAnime, trendingManga, popularManga, recentManga]);


  if (loading) return <Loader />;
  if (error) return <p className="text-center text-red-500">{error}</p>;

  const heroMedia = heroAnime[currentHeroIndex];

  return (
    <div className="space-y-12">
      {heroMedia && (
        <section className="relative h-[60vh] rounded-2xl overflow-hidden -mt-8 -mx-4">
           {heroAnime.map((anime, index) => (
             <img
              key={anime.id}
              src={anime.cover}
              alt={anime.title.romaji}
              className={`w-full h-full object-cover absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentHeroIndex ? 'opacity-100' : 'opacity-0'}`}
            />
           ))}
          <div className="absolute inset-0 bg-gradient-to-t from-background-primary via-background-primary/60 to-transparent"></div>
          <Link to={`/anime/${heroMedia.id}`} className="absolute bottom-0 left-0 p-8 md:p-12 text-white w-full">
            <div key={heroMedia.id} className="animate-fade-in">
                <h1 className="text-3xl md:text-5xl font-bold mb-4 drop-shadow-lg max-w-3xl">{heroMedia.title.romaji || heroMedia.title.english}</h1>
                <p className="max-w-2xl text-gray-200 line-clamp-2 md:line-clamp-3 drop-shadow-md" dangerouslySetInnerHTML={{ __html: heroMedia.description || '' }}></p>
            </div>
            {heroAnime.length > 1 && (
              <div className="absolute bottom-4 right-12 flex space-x-2">
                {heroAnime.map((_, index) => (
                  <button 
                    key={index} 
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrentHeroIndex(index); }}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${index === currentHeroIndex ? 'bg-accent scale-125' : 'bg-white/50 hover:bg-white'}`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </Link>
        </section>
      )}

      {trendingAnime.length > 0 && (
         <MediaCarousel title="Trending Anime" media={trendingAnime} type="anime" />
      )}
      {popularAnime.length > 0 && (
         <MediaCarousel title="Popular Anime" media={popularAnime} type="anime" />
      )}
      {recentAnime.length > 0 && (
         <MediaCarousel title="Recently Updated Anime" media={recentAnime} type="anime" />
      )}
      {trendingManga.length > 0 && (
         <MediaCarousel title="Trending Manga" media={trendingManga} type="manga" />
      )}
      {popularManga.length > 0 && (
         <MediaCarousel title="Popular Manga" media={popularManga} type="manga" />
      )}
      {recentManga.length > 0 && (
         <MediaCarousel title="Recently Updated Manga" media={recentManga} type="manga" />
      )}
    </div>
  );
};

export default HomePage;