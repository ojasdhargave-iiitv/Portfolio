import * as THREE from 'three';

export interface IdCardFrontConfig {
  title?: string;
  username?: string;
  location?: string;
  verified?: boolean;
  avatarSrc?: string;
  videoSrc?: string;
}

export const CARD_TEX_WIDTH = 1024;
export const CARD_TEX_HEIGHT = 1448; // Matches card mesh 0.70715 : 1.0 aspect ratio

const DEFAULT_CONFIG: Required<
  Pick<IdCardFrontConfig, 'title' | 'username' | 'location' | 'verified'>
> = {
  title: 'SIDEQUESTS',
  username: 'thenameis_ojas',
  location: 'Nagpur | Ahmedabad',
  verified: true,
};

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawVerifiedBadge(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.fillStyle = '#3897f0';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = r * 0.24;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy + r * 0.03);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.34);
  ctx.lineTo(cx + r * 0.45, cy - r * 0.28);
  ctx.stroke();
  ctx.restore();
}

function drawPlaceholderMediaIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const x = cx - w / 2;
  const y = cy - h / 2;
  traceRoundedRect(ctx, x, y, w, h, 14);
  ctx.stroke();

  // Sun circle
  ctx.beginPath();
  ctx.arc(x + w * 0.3, y + h * 0.34, w * 0.08, 0, Math.PI * 2);
  ctx.stroke();

  // Mountain peaks
  ctx.beginPath();
  ctx.moveTo(x + w * 0.1, y + h * 0.84);
  ctx.lineTo(x + w * 0.38, y + h * 0.56);
  ctx.lineTo(x + w * 0.54, y + h * 0.72);
  ctx.lineTo(x + w * 0.72, y + h * 0.44);
  ctx.lineTo(x + w * 0.9, y + h * 0.84);
  ctx.stroke();
  ctx.restore();
}

function drawHeartIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-2, -3, -12, -4, -12, 4);
  ctx.bezierCurveTo(-12, 11, -4, 15, 0, 20);
  ctx.bezierCurveTo(4, 15, 12, 11, 12, 4);
  ctx.bezierCurveTo(12, -4, 2, -3, 0, 6);
  ctx.closePath();
  ctx.translate(0, -10);
  ctx.fill();
  ctx.restore();
}

function drawCommentIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size * 0.45;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.55, false);
  ctx.lineTo(cx - r * 0.92, cy + r * 0.95);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawShareIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size * 0.46;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r * 0.2);
  ctx.lineTo(cx + r, cy - r * 0.85);
  ctx.lineTo(cx + r * 0.25, cy + r * 0.9);
  ctx.lineTo(cx - r * 0.12, cy + r * 0.15);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - r * 0.12, cy + r * 0.15);
  ctx.lineTo(cx + r, cy - r * 0.85);
  ctx.stroke();
  ctx.restore();
}

function drawBookmarkIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const w = size * 0.72;
  const h = size * 0.88;
  const x = cx - w / 2;
  const y = cy - h / 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(cx, y + h * 0.68);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawVideoCover(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) return;
  const targetRatio = w / h;
  const videoRatio = vw / vh;
  let sx = 0;
  let sy = 0;
  let sw = vw;
  let sh = vh;
  if (videoRatio > targetRatio) {
    sw = vh * targetRatio;
    sx = (vw - sw) / 2;
  } else {
    sh = vw / targetRatio;
    sy = (vh - sh) / 2;
  }
  ctx.drawImage(video, sx, sy, sw, sh, x, y, w, h);
}

export function renderFrontCardCanvas(
  ctx: CanvasRenderingContext2D,
  config: IdCardFrontConfig,
  avatarImg: HTMLImageElement | null,
  videoEl: HTMLVideoElement | null
) {
  const w = CARD_TEX_WIDTH;
  const h = CARD_TEX_HEIGHT;
  const title = config.title ?? DEFAULT_CONFIG.title;
  const username = config.username ?? DEFAULT_CONFIG.username;
  const location = config.location ?? DEFAULT_CONFIG.location;
  const verified = config.verified ?? DEFAULT_CONFIG.verified;

  ctx.clearRect(0, 0, w, h);

  // Full-card Instagram Post Layout Container (frosted translucent surface)
  const cardX = 12;
  const cardY = 12;
  const cardW = w - cardX * 2;
  const cardH = h - cardY * 2;

  ctx.save();
  traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(64, 64, 64, 0.48)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Post Header: Avatar + Account + Location + More Dots
  const avatarCx = cardX + 94;
  const avatarCy = cardY + 104;
  const avatarR = 46;

  const ringGrad = ctx.createLinearGradient(
    avatarCx - avatarR,
    avatarCy + avatarR,
    avatarCx + avatarR,
    avatarCy - avatarR
  );
  ringGrad.addColorStop(0, '#f58529');
  ringGrad.addColorStop(0.35, '#dd2a7b');
  ringGrad.addColorStop(0.7, '#8134af');
  ringGrad.addColorStop(1, '#515bd4');

  ctx.save();
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR + 6, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(avatarCx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);

  if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
    ctx.drawImage(
      avatarImg,
      avatarCx - avatarR,
      avatarCy - avatarR,
      avatarR * 2,
      avatarR * 2
    );
  } else {
    drawPlaceholderMediaIcon(ctx, avatarCx, avatarCy, 40, 30);
  }
  ctx.restore();

  // Username & Verified Check
  const textX = avatarCx + avatarR + 28;
  ctx.save();
  ctx.fillStyle = '#111827';
  ctx.font = '700 36px "Cabin", "Inter", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(username, textX, avatarCy - 4);
  const nameWidth = ctx.measureText(username).width;

  if (verified) {
    drawVerifiedBadge(ctx, textX + nameWidth + 24, avatarCy - 16, 16);
  }

  ctx.fillStyle = '#525866';
  ctx.font = '500 26px "Cabin", "Inter", system-ui, sans-serif';
  ctx.fillText(location, textX, avatarCy + 34);
  ctx.restore();

  // Three-dot menu icon
  ctx.save();
  ctx.fillStyle = '#111827';
  [-18, 0, 18].forEach((dx) => {
    ctx.beginPath();
    ctx.arc(cardX + cardW - 64 + dx, avatarCy, 4.8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Media Box filling the main body of the card (live video when videoSrc is set)
  const boxX = cardX + 34;
  const boxY = cardY + 188;
  const boxW = cardW - 68;
  const boxH = 1046;

  ctx.save();
  traceRoundedRect(ctx, boxX, boxY, boxW, boxH, 14);
  ctx.clip();
  ctx.fillStyle = 'rgba(218, 221, 226, 0.88)';
  ctx.fillRect(boxX, boxY, boxW, boxH);

  if (videoEl && videoEl.readyState >= 2) {
    drawVideoCover(ctx, videoEl, boxX, boxY, boxW, boxH);
  } else {
    drawPlaceholderMediaIcon(ctx, boxX + boxW / 2, boxY + boxH / 2, 184, 134);
  }
  ctx.restore();

  // Bottom Action Bar + Caption Space ("SIDEQUESTS" to the right of likes/actions)
  const actionY = boxY + boxH + 92;
  drawHeartIcon(ctx, boxX + 32, actionY, 50);
  drawCommentIcon(ctx, boxX + 110, actionY, 50);
  drawShareIcon(ctx, boxX + 188, actionY, 50);

  ctx.save();
  ctx.fillStyle = '#181a17';
  ctx.font = '800 44px "Cabin", "Inter", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, boxX + boxW - 78, actionY + 2);
  ctx.restore();

  drawBookmarkIcon(ctx, boxX + boxW - 28, actionY, 48);
}

export interface FrontCardTextureController {
  texture: THREE.CanvasTexture;
  updateConfig: (nextConfig: IdCardFrontConfig) => void;
  tickVideo: () => void;
  dispose: () => void;
}

export function createFrontCardTexture(
  renderer: THREE.WebGLRenderer,
  initialConfig: IdCardFrontConfig = {}
): FrontCardTextureController {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_TEX_WIDTH;
  canvas.height = CARD_TEX_HEIGHT;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false; // Matches GLTF UVs where V=0 is top of the front card
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;

  let currentConfig: IdCardFrontConfig = { ...initialConfig };
  let avatarImg: HTMLImageElement | null = null;
  let videoEl: HTMLVideoElement | null = null;
  let activeVideoSrc: string | undefined;
  let activeAvatarSrc: string | undefined;
  let disposed = false;

  const redraw = () => {
    if (disposed) return;
    renderFrontCardCanvas(ctx, currentConfig, avatarImg, videoEl);
    texture.needsUpdate = true;
  };

  const syncMedia = () => {
    if (currentConfig.avatarSrc !== activeAvatarSrc) {
      activeAvatarSrc = currentConfig.avatarSrc;
      avatarImg = null;
      if (activeAvatarSrc) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (!disposed && currentConfig.avatarSrc === activeAvatarSrc) {
            avatarImg = img;
            redraw();
          }
        };
        img.src = activeAvatarSrc;
      }
    }

    if (currentConfig.videoSrc !== activeVideoSrc) {
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
        videoEl = null;
      }
      activeVideoSrc = currentConfig.videoSrc;
      if (activeVideoSrc) {
        const video = document.createElement('video');
        video.crossOrigin = 'anonymous';
        video.src = activeVideoSrc;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.autoplay = true;
        video.play().catch(() => {
          // Autoplay may be deferred until interaction
        });
        videoEl = video;
      }
    }

    redraw();
  };

  syncMedia();

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => redraw()).catch(() => undefined);
  }

  return {
    texture,
    updateConfig: (nextConfig: IdCardFrontConfig) => {
      currentConfig = { ...nextConfig };
      syncMedia();
    },
    tickVideo: () => {
      if (videoEl && videoEl.readyState >= 2) {
        redraw();
      }
    },
    dispose: () => {
      disposed = true;
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
        videoEl = null;
      }
      texture.dispose();
    },
  };
}

