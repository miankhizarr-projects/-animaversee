// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { useParams, Link } from 'react-router-dom';
import { MangaInfo, MangaHereChapter, MangaHerePage } from '../types';
import { getMediaInfo, getMangaHereChapterPages } from '../services/jikanService';
import Loader from '../components/Loader';

const MangaReaderPage: React.FC = () => {
    const { id } = useParams<{ id: string }>(); // AniList ID

    // State
    // Fix: Used React.useState and React.useEffect after changing to namespace import.
    const [mangaInfo, setMangaInfo] = React.useState<MangaInfo | null>(null);
    const [chapters, setChapters] = React.useState<MangaHereChapter[]>([]);
    const [currentChapter, setCurrentChapter] = React.useState<MangaHereChapter | null>(null);
    const [pages, setPages] = React.useState<MangaHerePage[]>([]);

    const [loading, setLoading] = React.useState(true);
    const [pageLoading, setPageLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    
    // Fetch initial manga info and chapter list
    React.useEffect(() => {
        const fetchInitialData = async () => {
            if (!id) return;
            setLoading(true);
            setError(null);
            try {
                // 1. Get AniList info AND mangahere chapters in one call
                // FIX: Cast result to MangaInfo as getMediaInfo with 'manga' type returns MangaInfo.
                const data = await getMediaInfo('manga', id) as MangaInfo;
                setMangaInfo(data);

                if (!data.chapters || data.chapters.length === 0) {
                     throw new Error("Could not find chapters for this manga on the reading provider.");
                }
                
                // The chapters are already here, no need to search or call getMangaHereInfo
                const mangaHereChapters: MangaHereChapter[] = data.chapters.map(c => ({
                    id: c.id,
                    title: c.title,
                    number: c.number,
                    pages: 0 // This info is not available at this stage
                }));

                // API often returns chapters from newest to oldest, so we reverse
                setChapters(mangaHereChapters.reverse());

            } catch (err: any) {
                setError(err.message || 'Failed to load manga data. This title might not be available to read.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
        window.scrollTo(0, 0);
    }, [id]);
    
    // Fetch pages when current chapter changes
    React.useEffect(() => {
        const fetchPages = async () => {
            if (!currentChapter) return;
            setPageLoading(true);
            setError(null);
            setPages([]);
            try {
                const response = await getMangaHereChapterPages(currentChapter.id);
                setPages(response.results);
            } catch (err) {
                console.error("Failed to load chapter pages", err);
                setError("Could not load pages for this chapter.");
            } finally {
                setPageLoading(false);
                window.scrollTo(0, 0);
            }
        };

        fetchPages();
    }, [currentChapter]);

    const handleChapterChange = (chapterId: string) => {
        const chapter = chapters.find(c => c.id === chapterId);
        if (chapter) {
            setCurrentChapter(chapter);
        }
    };

    const navigateChapter = (direction: 'prev' | 'next') => {
        if (!currentChapter) return;
        const currentIndex = chapters.findIndex(c => c.id === currentChapter.id);
        const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
        if (newIndex >= 0 && newIndex < chapters.length) {
            setCurrentChapter(chapters[newIndex]);
        }
    };

    const currentChapterIndex = currentChapter ? chapters.findIndex(c => c.id === currentChapter.id) : -1;
    const hasNextChapter = currentChapterIndex !== -1 && currentChapterIndex < chapters.length - 1;
    const hasPrevChapter = currentChapterIndex > 0;

    const title = mangaInfo?.title.romaji || mangaInfo?.title.english;

    // Render logic
    if (loading) return <Loader />;
    if (error && chapters.length === 0) return <p className="text-center text-red-500 py-20">{error}</p>;

    return (
        <div className="flex flex-col items-center">
            {/* Header / Controls */}
            <header className="sticky top-[72px] bg-background-secondary/90 backdrop-blur-sm z-30 w-full p-4 border-b border-background-tertiary">
                <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex-1 text-center sm:text-left min-w-0">
                        <Link to={`/manga/${id}`} className="text-xl font-bold text-text-primary hover:text-accent-hover transition-colors truncate block">{title}</Link>
                        <p className="text-sm text-text-muted">{currentChapter ? `Chapter ${currentChapter.number}` : 'Select a chapter'}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => navigateChapter('prev')} disabled={!hasPrevChapter} className="px-3 py-2 bg-background-tertiary rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent hover:text-white transition-colors">Prev</button>
                        
                        <select
                            value={currentChapter?.id || ''}
                            onChange={(e) => handleChapterChange(e.target.value)}
                            className="bg-background-tertiary text-text-primary rounded-md p-2 border-transparent focus:border-accent focus:ring-0 w-40 sm:w-48"
                        >
                            <option value="" disabled>Select Chapter</option>
                            {chapters.map(ch => (
                                <option key={ch.id} value={ch.id} className="bg-background-secondary text-text-primary">Chapter {ch.number}</option>
                            ))}
                        </select>
                        
                        <button onClick={() => navigateChapter('next')} disabled={!hasNextChapter} className="px-3 py-2 bg-background-tertiary rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent hover:text-white transition-colors">Next</button>
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="w-full max-w-3xl py-8">
                {pageLoading && <Loader />}
                
                {error && !pageLoading && <p className="text-center text-red-500">{error}</p>}
                
                {!currentChapter && !pageLoading && chapters.length > 0 && (
                     <div className="text-center text-text-muted py-40">
                        <h2 className="text-2xl font-semibold">Welcome to the reader!</h2>
                        <p>Please select a chapter from the dropdown above to begin reading.</p>
                    </div>
                )}

                {currentChapter && !pageLoading && pages.length > 0 && (
                    <div className="flex flex-col items-center">
                        {pages.map(page => (
                            <img 
                                key={page.page}
                                src={page.img}
                                alt={`Page ${page.page}`}
                                className="w-full h-auto"
                                loading="lazy"
                            />
                        ))}
                    </div>
                )}

                {!pageLoading && currentChapter && pages.length === 0 && !error && (
                    <div className="text-center text-text-muted py-40">
                        <p>No pages found for this chapter.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default MangaReaderPage;
