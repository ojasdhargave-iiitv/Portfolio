import React, { useId } from 'react';

interface WorksFolderProps {
  name: string;
  projectCount: number;
  onClick: () => void;
}

export const WorksFolder: React.FC<WorksFolderProps> = ({ name, projectCount, onClick }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `folderFrontGrad-${uid}`;
  const highlightId = `folderHighlight-${uid}`;
  const noiseId = `folderSandNoise-${uid}`;
  const clipId = `folderFlapClip-${uid}`;
  const boxClipId = `folderFlapBoxClip-${uid}`;

  return (
    <button
      type="button"
      className="works-folder-btn"
      onClick={onClick}
      aria-label={`Open ${name} projects`}
    >
      <div className="works-folder-icon">
        {/* Back folder plate */}
        <div className="works-folder-back" />

        {/* Document pages inside the folder that pop up on hover */}
        <div className="works-folder-page works-folder-page-back" />
        <div className="works-folder-page works-folder-page-front">
          <span className="works-folder-page-line short" />
          <span className="works-folder-page-line" />
          <span className="works-folder-page-line medium" />
        </div>

        {/* Translucent frosted + sandy-textured front folder flap */}
        <div
          className="works-folder-front-wrap"
          style={{ clipPath: `url(#${boxClipId})` }}
        >
          <svg
            className="works-folder-front"
            viewBox="0 0 220 156"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <clipPath id={boxClipId} clipPathUnits="objectBoundingBox">
                <path d="M0 0.1026C0 0.0459 0.0326 0 0.0727 0H0.3023C0.3282 0 0.3523 0.0173 0.3682 0.0462L0.3932 0.0917C0.4055 0.1141 0.4245 0.1269 0.4445 0.1269H0.9273C0.9674 0.1269 1 0.1728 1 0.2295V0.8974C1 0.9541 0.9674 1 0.9273 1H0.0727C0.0326 1 0 0.9541 0 0.8974V0.1026Z" />
              </clipPath>
              <linearGradient id={gradId} x1="110" y1="0" x2="110" y2="156" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#8CC8FF" stopOpacity="0.72" />
                <stop offset="50%" stopColor="#5FAEF7" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#3E92E6" stopOpacity="0.86" />
              </linearGradient>

              <linearGradient id={highlightId} x1="110" y1="0" x2="110" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>

              <filter id={noiseId} x="0%" y="0%" width="100%" height="100%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.95"
                  numOctaves="3"
                  seed="7"
                  stitchTiles="stitch"
                  result="noise"
                />
                <feColorMatrix
                  type="saturate"
                  values="0"
                  in="noise"
                  result="monoNoise"
                />
                <feComponentTransfer in="monoNoise" result="sandyGrain">
                  <feFuncA type="linear" slope="0.22" />
                </feComponentTransfer>
              </filter>

              <clipPath id={clipId}>
                <path d="M0 16C0 7.16344 7.16344 0 16 0H66.5C72.2 0 77.5 2.7 81 7.2L86.5 14.3C89.2 17.8 93.4 19.8 97.8 19.8H204C212.837 19.8 220 26.9634 220 35.8V140C220 148.837 212.837 156 204 156H16C7.16344 156 0 148.837 0 140V16Z" />
              </clipPath>
            </defs>

            <g clipPath={`url(#${clipId})`}>
              {/* Translucent blue base */}
              <rect x="0" y="0" width="220" height="156" fill={`url(#${gradId})`} />

              {/* Sandy / frosted grain texture */}
              <rect
                x="0"
                y="0"
                width="220"
                height="156"
                filter={`url(#${noiseId})`}
                style={{ mixBlendMode: 'overlay' }}
              />

              {/* Subtle top specular rim */}
              <path
                d="M0 16C0 7.16344 7.16344 0 16 0H66.5C72.2 0 77.5 2.7 81 7.2L86.5 14.3C89.2 17.8 93.4 19.8 97.8 19.8H204C212.837 19.8 220 26.9634 220 35.8V42C220 33.1634 212.837 26 204 26H97.8C93.4 26 89.2 24 86.5 20.5L81 13.4C77.5 8.9 72.2 6.2 66.5 6.2H16C7.16344 6.2 0 13.3634 0 22.2V16Z"
                fill={`url(#${highlightId})`}
              />
            </g>
          </svg>
        </div>
      </div>

      <div className="works-folder-meta">
        <span className="works-folder-name">{name}</span>
        <span className="works-folder-count">
          {projectCount > 0
            ? `${String(projectCount).padStart(2, '0')} ${projectCount === 1 ? 'PROJECT' : 'PROJECTS'}`
            : 'COMING SOON'}
        </span>
      </div>
    </button>
  );
};
