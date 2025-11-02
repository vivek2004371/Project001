import express, { Response } from 'express';
import pool from '../db/database.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

// Get user's playlists
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM playlists WHERE user_id = $1 ORDER BY created_at DESC',
      [req.userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get playlists error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get playlist by ID with songs
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Get playlist info
    const playlistResult = await pool.query(
      'SELECT * FROM playlists WHERE id = $1 AND (user_id = $2 OR is_public = true)',
      [id, req.userId]
    );

    if (playlistResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Get playlist songs
    const songsResult = await pool.query(`
      SELECT
        s.id, s.title, s.duration, s.audio_url, s.cover_url,
        a.id as artist_id, a.name as artist_name,
        ps.position
      FROM playlist_songs ps
      JOIN songs s ON ps.song_id = s.id
      LEFT JOIN artists a ON s.artist_id = a.id
      WHERE ps.playlist_id = $1
      ORDER BY ps.position
    `, [id]);

    res.json({
      ...playlistResult.rows[0],
      songs: songsResult.rows,
    });
  } catch (error) {
    console.error('Get playlist error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create playlist
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, is_public } = req.body;

    const result = await pool.query(
      'INSERT INTO playlists (user_id, name, description, is_public) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.userId, name, description || null, is_public || false]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create playlist error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update playlist
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, is_public, cover_url } = req.body;

    const result = await pool.query(
      `UPDATE playlists
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           is_public = COALESCE($3, is_public),
           cover_url = COALESCE($4, cover_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [name, description, is_public, cover_url, id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update playlist error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete playlist
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM playlists WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Delete playlist error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add song to playlist
router.post('/:id/songs', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { song_id } = req.body;

    // Check if user owns the playlist
    const playlistCheck = await pool.query(
      'SELECT * FROM playlists WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );

    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Get next position
    const positionResult = await pool.query(
      'SELECT COALESCE(MAX(position), 0) + 1 as next_position FROM playlist_songs WHERE playlist_id = $1',
      [id]
    );

    const position = positionResult.rows[0].next_position;

    // Add song
    await pool.query(
      'INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES ($1, $2, $3) ON CONFLICT (playlist_id, song_id) DO NOTHING',
      [id, song_id, position]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Add song to playlist error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Remove song from playlist
router.delete('/:id/songs/:songId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id, songId } = req.params;

    // Check if user owns the playlist
    const playlistCheck = await pool.query(
      'SELECT * FROM playlists WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );

    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    await pool.query(
      'DELETE FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2',
      [id, songId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Remove song from playlist error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
