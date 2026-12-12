import fs from 'fs';
import path from 'path';
import { NextFunction, Request, Response } from 'express';

const MODEL_FILES: Record<string, string> = {
  'id-card': 'id-card.glb',
};

const MODELS_DIR = path.resolve(__dirname, '../../assets/models');

/**
 * Serves an allowlisted 3D GLB model file from the backend assets directory.
 */
export function getModelByName(
  req: Request<{ name: string }>,
  res: Response,
  next: NextFunction
) {
  const fileName = MODEL_FILES[req.params.name];
  if (!fileName) {
    res.status(404).json({ success: false, message: 'Model not found' });
    return;
  }

  const filePath = path.join(MODELS_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ success: false, message: 'Model file missing' });
    return;
  }

  res.setHeader('Content-Type', 'model/gltf-binary');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.sendFile(filePath, (err) => {
    if (err && !res.headersSent) {
      next(err);
    }
  });
}

