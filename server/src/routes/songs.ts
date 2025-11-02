import express, { Response } from 'express';
import pool from '../db/database.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

// Get all songs
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT
        s.id, s.title, s.duration, s.audio_url, s.cover_url, s.play_count,
        a.id as artist_id, a.name as artist_name,
        al.id as album_id, al.title as album_title
      FROM songs s
      LEFT JOIN artists a ON s.artist_id = a.id
      LEFT JOIN albums al ON s.album_id = al.id
      ORDER BY s.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get songs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get song by ID
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT
        s.id, s.title, s.duration, s.audio_url, s.cover_url, s.play_count,
        a.id as artist_id, a.name as artist_name, a.image_url as artist_image,
        al.id as album_id, al.title as album_title, al.cover_url as album_cover
      FROM songs s
      LEFT JOIN artists a ON s.artist_id = a.id
      LEFT JOIN albums al ON s.album_id = al.id
      WHERE s.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Song not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get song error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Search songs
router.get('/search/:query', async (req: AuthRequest, res: Response) => {
  try {
    const { query } = req.params;
    const result = await pool.query(`
      SELECT
        s.id, s.title, s.duration, s.audio_url, s.cover_url, s.play_count,
        a.id as artist_id, a.name as artist_name,
        al.id as album_id, al.title as album_title
      FROM songs s
      LEFT JOIN artists a ON s.artist_id = a.id
      LEFT JOIN albums al ON s.album_id = al.id
      WHERE s.title ILIKE $1 OR a.name ILIKE $1
      ORDER BY s.play_count DESC
      LIMIT 50
    `, [`%${query}%`]);

    res.json(result.rows);
  } catch (error) {
    console.error('Search songs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Increment play count
router.post('/:id/play', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Update play count
    await pool.query('UPDATE songs SET play_count = play_count + 1 WHERE id = $1', [id]);

    // Add to recently played
    await pool.query(
      'INSERT INTO recently_played (user_id, song_id) VALUES ($1, $2)',
      [req.userId, id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Play song error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's recently played
router.get('/user/recently-played', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT DISTINCT ON (s.id)
        s.id, s.title, s.duration, s.audio_url, s.cover_url,
        a.id as artist_id, a.name as artist_name,
        rp.played_at
      FROM recently_played rp
      JOIN songs s ON rp.song_id = s.id
      LEFT JOIN artists a ON s.artist_id = a.id
      WHERE rp.user_id = $1
      ORDER BY s.id, rp.played_at DESC
      LIMIT 20
    `, [req.userId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get recently played error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
