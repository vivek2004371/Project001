-- Sample seed data for Spotify Clone
-- Note: Replace audio_url and image URLs with actual hosted files

-- Insert sample artists
INSERT INTO artists (name, bio, image_url) VALUES
('The Weeknd', 'Canadian singer, songwriter, and record producer', 'https://i.scdn.co/image/ab6761610000e5eb214f3cf1cbe7139c1e26ffbb'),
('Taylor Swift', 'American singer-songwriter', 'https://i.scdn.co/image/ab6761610000e5eb859e4c14fa59296c8649e0e4'),
('Drake', 'Canadian rapper and singer', 'https://i.scdn.co/image/ab6761610000e5eb4293385d324db8558179afd9'),
('Billie Eilish', 'American singer and songwriter', 'https://i.scdn.co/image/ab6761610000e5eb6a7a0fb9a88f4e1d1f71e9bd'),
('Ed Sheeran', 'English singer-songwriter', 'https://i.scdn.co/image/ab6761610000e5eb5a00969a4698c3132a15fbb0');

-- Insert sample albums
INSERT INTO albums (title, artist_id, cover_url, release_year) VALUES
('After Hours', 1, 'https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36', 2020),
('Midnights', 2, 'https://i.scdn.co/image/ab67616d0000b273bb54dde68cd23e2a268ae0f5', 2022),
('Certified Lover Boy', 3, 'https://i.scdn.co/image/ab67616d0000b273cd945b4e3de57edd28481a3f', 2021),
('Happier Than Ever', 4, 'https://i.scdn.co/image/ab67616d0000b2732a038d3bf875d23e4aeaa84e', 2021),
('Divide', 5, 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96', 2017);

-- Insert sample songs
-- Note: These are placeholder URLs. You'll need to replace them with actual audio file URLs
INSERT INTO songs (title, artist_id, album_id, duration, audio_url, cover_url, play_count) VALUES
('Blinding Lights', 1, 1, 200, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 'https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36', 15000000),
('Save Your Tears', 1, 1, 215, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 'https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36', 12000000),
('Anti-Hero', 2, 2, 200, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 'https://i.scdn.co/image/ab67616d0000b273bb54dde68cd23e2a268ae0f5', 10000000),
('Lavender Haze', 2, 2, 202, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', 'https://i.scdn.co/image/ab67616d0000b273bb54dde68cd23e2a268ae0f5', 9000000),
('One Dance', 3, 3, 173, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', 'https://i.scdn.co/image/ab67616d0000b273cd945b4e3de57edd28481a3f', 8000000),
('Happier Than Ever', 4, 4, 298, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', 'https://i.scdn.co/image/ab67616d0000b2732a038d3bf875d23e4aeaa84e', 7000000),
('bad guy', 4, 4, 194, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', 'https://i.scdn.co/image/ab67616d0000b2732a038d3bf875d23e4aeaa84e', 11000000),
('Shape of You', 5, 5, 233, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96', 13000000),
('Perfect', 5, 5, 263, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96', 9500000),
('Starboy', 1, 1, 230, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', 'https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36', 8500000);

-- Verify insertions
SELECT 'Artists:', COUNT(*) FROM artists;
SELECT 'Albums:', COUNT(*) FROM albums;
SELECT 'Songs:', COUNT(*) FROM songs;

-- Display sample data
SELECT
  s.id,
  s.title as song_title,
  a.name as artist_name,
  al.title as album_title,
  s.duration
FROM songs s
JOIN artists a ON s.artist_id = a.id
LEFT JOIN albums al ON s.album_id = al.id
ORDER BY s.play_count DESC;
