import { createSignal, onCleanup, onMount } from 'solid-js';

interface SlideshowProps {
  images: string[];
  altPrefix?: string;
  autoPlay?: boolean;
  interval?: number;
}

export default function Slideshow(props: SlideshowProps) {
  const [currentIndex, setCurrentIndex] = createSignal(0);
  const [isHovered, setIsHovered] = createSignal(false);
  const intervalTime = props.interval || 3500;
  const altPrefix = props.altPrefix || "Slide";
  let timer: any;

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % props.images.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + props.images.length) % props.images.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const startAutoPlay = () => {
    setIsHovered(false);
    if (props.autoPlay !== false) {
      timer = setInterval(nextSlide, intervalTime);
    }
  };

  const stopAutoPlay = () => {
    setIsHovered(true);
    if (timer) clearInterval(timer);
  };

  onMount(() => {
    startAutoPlay();
  });

  onCleanup(() => {
    stopAutoPlay();
  });

  if (!props.images || props.images.length === 0) return null;

  return (
    <div 
      className="not-prose relative w-full my-12 rounded-2xl overflow-hidden bg-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-black/5 group"
      onMouseEnter={stopAutoPlay}
      onMouseLeave={startAutoPlay}
    >
      <style>{`
        @keyframes slide-progress {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
      `}</style>

      {/* Progress Bar (Top) */}
      <div className="absolute top-0 left-0 w-full h-1 md:h-1.5 bg-blue-500 z-30">
        {(() => {
          // By accessing currentIndex() here, SolidJS re-evaluates this block when it changes,
          // effectively recreating the div and resetting the CSS animation.
          const current = currentIndex();
          return (
            <div 
              className="h-full bg-white/70"
              style={{
                'transform-origin': 'left',
                animation: props.autoPlay !== false ? `slide-progress ${intervalTime}ms linear` : 'none',
                'animation-play-state': isHovered() ? 'paused' : 'running'
              }}
            />
          );
        })()}
      </div>

      {/* Aspect ratio container (16:9) with Horizontal Slide */}
      <div className="relative w-full pb-[56.25%] overflow-hidden">
        <div 
          className="absolute top-0 left-0 h-full flex transition-transform duration-700 ease-in-out"
          style={{ 
            width: `${props.images.length * 100}%`,
            transform: `translateX(-${(currentIndex() * 100) / props.images.length}%)`
          }}
        >
          {props.images.map((img, index) => (
            <div 
              className="w-full h-full shrink-0 relative" 
              style={{ width: `${100 / props.images.length}%` }}
            >
              <img 
                src={img} 
                alt={`${altPrefix} ${index + 1}`} 
                className="w-full h-full object-cover"
                loading={index === 0 ? "eager" : "lazy"}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      {props.images.length > 1 && (
        <>
          <button 
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-white/80 text-gray-800 backdrop-blur-sm shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white disabled:opacity-30 focus:outline-none"
            aria-label="Previous slide"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>
          
          <button 
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-white/80 text-gray-800 backdrop-blur-sm shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white disabled:opacity-30 focus:outline-none"
            aria-label="Next slide"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>

          {/* Smoother, taller Bottom Gradient Overlay for dots visibility */}
          <div className="absolute bottom-0 left-0 right-0 h-52 bg-gradient-to-t from-black/70 via-black/0 to-transparent z-10 pointer-events-none" />

          {/* Dots Indicator */}
          <div className="absolute bottom-4 left-0 right-0 z-20 flex justify-center gap-2">
            {props.images.map((_, index) => (
              <button
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full transition-all duration-300 shadow-sm ${
                  index === currentIndex() 
                    ? 'bg-white w-6 md:w-8' 
                    : 'bg-white/50 hover:bg-white/80'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
