import express, { Response } from 'express';
import pool from '../db/database.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

// Get user's favorite songs
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT
        s.id, s.title, s.duration, s.audio_url, s.cover_url,
        a.id as artist_id, a.name as artist_name,
        uf.created_at as favorited_at
      FROM user_favorites uf
      JOIN songs s ON uf.song_id = s.id
      LEFT JOIN artists a ON s.artist_id = a.id
      WHERE uf.user_id = $1
      ORDER BY uf.created_at DESC
    `, [req.userId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add song to favorites
router.post('/:songId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { songId } = req.params;

    await pool.query(
      'INSERT INTO user_favorites (user_id, song_id) VALUES ($1, $2) ON CONFLICT (user_id, song_id) DO NOTHING',
      [req.userId, songId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Remove song from favorites
router.delete('/:songId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { songId } = req.params;

    await pool.query(
      'DELETE FROM user_favorites WHERE user_id = $1 AND song_id = $2',
      [req.userId, songId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Check if song is favorited
router.get('/check/:songId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { songId } = req.params;

    const result = await pool.query(
      'SELECT EXISTS(SELECT 1 FROM user_favorites WHERE user_id = $1 AND song_id = $2) as is_favorite',
      [req.userId, songId]
    );

    res.json({ is_favorite: result.rows[0].is_favorite });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
