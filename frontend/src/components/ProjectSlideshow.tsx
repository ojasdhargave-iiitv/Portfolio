import React, { useEffect, useState } from 'react';

interface ProjectSlideshowProps {
  images: string[];
  githubUrl: string;
}

export function ProjectSlideshow({ images, githubUrl }: ProjectSlideshowProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (images.length <= 1 || isHovered) return;

    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [images, isHovered]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIdx((prev) => (prev + 1) % images.length);
  };

  const handleDotClick = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIdx(idx);
  };

  const handleImageClick = () => {
    window.open(githubUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="project-slideshow"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleImageClick}
    >
      {images.map((img, idx) => (
        <img
          key={img}
          src={img}
          alt={`Slide ${idx + 1}`}
          className={`slideshow-img ${idx === currentIdx ? 'active' : ''}`}
        />
      ))}

      <div className="slideshow-overlay" />

      {images.length > 1 && (
        <>
          <button
            className="slideshow-arrow prev"
            onClick={handlePrev}
            aria-label="Previous image"
          >
            ‹
          </button>
          <button
            className="slideshow-arrow next"
            onClick={handleNext}
            aria-label="Next image"
          >
            ›
          </button>

          <div className="slideshow-dots">
            {images.map((_, idx) => (
              <span
                key={idx}
                className={`slideshow-dot ${idx === currentIdx ? 'active' : ''}`}
                onClick={(e) => handleDotClick(idx, e)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

