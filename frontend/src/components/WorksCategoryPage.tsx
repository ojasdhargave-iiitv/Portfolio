import React, { useEffect, useRef, useState } from 'react';
import { WorkCategory } from '../data/projects';
import { ProjectSlideshow } from './ProjectSlideshow';

interface WorksCategoryPageProps {
  category: WorkCategory;
  hdbgUrl: string;
  logoUrl: string;
  onBackToWorks: () => void;
  onGoHome: () => void;
}

export const WorksCategoryPage: React.FC<WorksCategoryPageProps> = ({
  category,
  hdbgUrl,
  logoUrl,
  onBackToWorks,
  onGoHome,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const targetXRef = useRef(0);
  const currentXRef = useRef(0);
  const maxScrollRef = useRef(0);
  const [translateX, setTranslateX] = useState(0);

  useEffect(() => {
    // Reset scroll when category changes
    targetXRef.current = 0;
    currentXRef.current = 0;
    setTranslateX(0);

    const updateBounds = () => {
      if (!viewportRef.current || !trackRef.current) {
        maxScrollRef.current = 0;
        return;
      }
      const viewportWidth = viewportRef.current.clientWidth;
      const trackWidth = trackRef.current.scrollWidth;
      maxScrollRef.current = Math.max(0, trackWidth - viewportWidth);
      targetXRef.current = Math.min(targetXRef.current, maxScrollRef.current);
      currentXRef.current = Math.min(currentXRef.current, maxScrollRef.current);
    };

    updateBounds();
    window.addEventListener('resize', updateBounds);

    const handleWheel = (e: WheelEvent) => {
      if (maxScrollRef.current <= 0) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetXRef.current = Math.max(
        0,
        Math.min(maxScrollRef.current, targetXRef.current + delta * 1.15)
      );
    };

    let touchStartX = 0;
    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (maxScrollRef.current <= 0 || e.touches.length === 0) return;
      const dx = touchStartX - e.touches[0].clientX;
      const dy = touchStartY - e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      targetXRef.current = Math.max(
        0,
        Math.min(maxScrollRef.current, targetXRef.current + delta * 1.4)
      );
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    let animationId: number;
    const animate = () => {
      const diff = targetXRef.current - currentXRef.current;
      if (Math.abs(diff) > 0.2) {
        currentXRef.current += diff * 0.09;
        setTranslateX(-currentXRef.current);
      } else if (currentXRef.current !== targetXRef.current) {
        currentXRef.current = targetXRef.current;
        setTranslateX(-currentXRef.current);
      }
      animationId = requestAnimationFrame(animate);
    };
    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', updateBounds);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [category.slug]);

  return (
    <div className="works-category-page">
      {/* Default off-white video background */}
      <video
        src={hdbgUrl}
        autoPlay
        loop
        muted
        playsInline
        className="bg-video"
        style={{
          mixBlendMode: 'multiply',
          opacity: 0.08,
        }}
      />

      {/* Top Navigation */}
      <div className="works-page-header">
        <div
          className="name-block works-page-name"
          onClick={onGoHome}
          style={{ cursor: 'pointer', color: '#282C20' }}
        >
          <span>OJAS</span>
          <span className="name-block2">DHAR</span>
          <span className="name-block2" style={{ fontSize: 'var(--name-gave-font-size, 25.5px)' }}>
            GAVE
          </span>
        </div>

        <img
          className="brand-logo works-page-logo"
          src={logoUrl}
          alt="OD logo"
          onClick={onGoHome}
          style={{ cursor: 'pointer' }}
        />

        <button
          type="button"
          className="works-back-btn"
          onClick={onBackToWorks}
        >
          <span aria-hidden="true">←</span> BACK TO WORKS
        </button>
      </div>

      {/* Page Content */}
      <main className="works-page-main">
        <div className="works-page-hero">
          <div className="works-page-breadcrumb">WORKS / {category.name.toUpperCase()}</div>
          <h1 className="works-page-title">{category.name.toUpperCase()}</h1>
          <p className="works-page-subtitle">{category.subtitle}</p>
        </div>

        {category.projects.length > 0 ? (
          <div className="works-page-track-viewport" ref={viewportRef}>
            <div
              className="works-page-track"
              ref={trackRef}
              style={{ transform: `translateX(${translateX}px)` }}
            >
              {category.projects.map((project, idx) => (
                <div
                  className="work-card works-page-card"
                  key={project.shortName}
                  onClick={() => window.open(project.githubUrl, '_blank', 'noopener,noreferrer')}
                >
                  <div className="work-card-header">
                    <span className="work-card-project-name">{project.title}</span>
                    <div className="work-card-header-dots">
                      <span className="header-dot"></span>
                      <span className="header-dot"></span>
                    </div>
                  </div>

                  <div className="work-card-image-wrap" onClick={(e) => e.stopPropagation()}>
                    <ProjectSlideshow images={project.images} githubUrl={project.githubUrl} />
                  </div>

                  <div className="work-card-footer-container">
                    <p className="work-card-desc">{project.description}</p>

                    <div className="work-card-tech-stack" onClick={(e) => e.stopPropagation()}>
                      {project.techStack.map((tech) => (
                        <span key={tech} className="tech-badge">{tech}</span>
                      ))}
                    </div>

                    <div className="work-card-footer-row">
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="work-card-link-underlined"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {project.shortName}
                      </a>

                      <div className="work-card-footer-right" onClick={(e) => e.stopPropagation()}>
                        <div className="work-card-count">
                          <svg className="count-arrow" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span>0{idx + 1}/0{category.projects.length}</span>
                        </div>
                        <div className="footer-separator" />
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="work-card-btn"
                        >
                          See more
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="works-empty-state">
            <div className="works-empty-badge">COMING SOON</div>
            <h2 className="works-empty-title">{category.name} Showcase</h2>
            <p className="works-empty-desc">
              Curated {category.name.toLowerCase()} case studies and visuals are being prepared for this folder.
            </p>
            <button
              type="button"
              className="works-back-btn"
              onClick={onBackToWorks}
            >
              <span aria-hidden="true">←</span> BACK TO WORKS
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
