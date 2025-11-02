export interface User {
  id: number;
  email: string;
  username: string;
  display_name: string;
  avatar_url?: string;
}

export interface Song {
  id: number;
  title: string;
  duration: number;
  audio_url: string;
  cover_url?: string;
  artist_id?: number;
  artist_name?: string;
  album_id?: number;
  album_title?: string;
  play_count?: number;
}

export interface Playlist {
  id: number;
  user_id: number;
  name: string;
  description?: string;
  cover_url?: string;
  is_public: boolean;
  created_at: string;
  songs?: Song[];
}

export interface Artist {
  id: number;
  name: string;
  bio?: string;
  image_url?: string;
}
