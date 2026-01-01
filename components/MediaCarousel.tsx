// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { Media } from '../types';
import MediaCard from './MediaCard';

interface MediaCarouselProps {
  title: string;
  media: Media[];
  type: 'anime' | 'manga';
  onRemove?: (mediaId: string) => void;
}

const MediaCarousel: React.FC<MediaCarouselProps> = ({ title, media, type, onRemove }) => {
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
  }, [checkButtons, media]);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (el) {
      const scrollAmount = el.clientWidth * 0.8;
      el.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  if (!media || media.length === 0) {
    return null;
  }

  return (
    <section className="mb-12">
      <h2 className="text-3xl font-bold mb-6 text-text-primary border-l-4 border-accent pl-4">{title}</h2>
      <div className="relative group/carousel">
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            aria-label="Scroll left"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-background-primary/50 hover:bg-accent transition-all duration-300 rounded-full p-2 text-text-primary hover:text-white ml-2 opacity-0 group-hover/carousel:opacity-100 hidden md:flex items-center justify-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
        )}
        <div ref={scrollRef} className="flex space-x-6 overflow-x-auto pb-4 scrollbar-hide">
          {media.map((item) => (
            <div key={item.id} className="flex-shrink-0 w-48 md:w-56">
              <MediaCard media={item} type={type} onRemove={onRemove} />
            </div>
          ))}
        </div>
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            aria-label="Scroll right"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-background-primary/50 hover:bg-accent transition-all duration-300 rounded-full p-2 text-text-primary hover:text-white mr-2 opacity-0 group-hover/carousel:opacity-100 hidden md:flex items-center justify-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        )}
      </div>
    </section>
  );
};

export default MediaCarousel;
