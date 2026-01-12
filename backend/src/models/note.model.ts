import { query } from '../db';

// Note interface
export interface Note {
  id: number;
  user_id: number;
  title: string;
  content: string;
  tags: string[];
  created_at: Date;
  updated_at: Date;
}

export interface CreateNoteDTO {
  title: string;
  content?: string;
  tags?: string[];
}

export interface UpdateNoteDTO {
  title?: string;
  content?: string;
  tags?: string[];
}

// Note Model - Database operations
export const NoteModel = {
  // Create new note
  async create(userId: number, data: CreateNoteDTO): Promise<Note> {
    const result = await query(
      `INSERT INTO notes (user_id, title, content, tags) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [userId, data.title, data.content || '', data.tags || []]
    );
    return result.rows[0] as Note;
  },

  // Find all notes by user ID
  async findByUserId(userId: number): Promise<Note[]> {
    const result = await query(
      `SELECT * FROM notes WHERE user_id = $1 ORDER BY updated_at DESC`,
      [userId]
    );
    return result.rows as Note[];
  },

  // Find notes by user ID and tags (filter)
  async findByUserIdAndTags(userId: number, tags: string[]): Promise<Note[]> {
    const result = await query(
      `SELECT * FROM notes 
       WHERE user_id = $1 AND tags && $2 
       ORDER BY updated_at DESC`,
      [userId, tags]
    );
    return result.rows as Note[];
  },

  // Find single note by ID
  async findById(id: number): Promise<Note | null> {
    const result = await query(
      'SELECT * FROM notes WHERE id = $1',
      [id]
    );
    return (result.rows[0] as Note) || null;
  },

  // Find note by ID and user ID (for authorization)
  async findByIdAndUserId(id: number, userId: number): Promise<Note | null> {
    const result = await query(
      'SELECT * FROM notes WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return (result.rows[0] as Note) || null;
  },

  // Update note
  async update(id: number, userId: number, data: UpdateNoteDTO): Promise<Note | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(data.title);
    }
    if (data.content !== undefined) {
      updates.push(`content = $${paramCount++}`);
      values.push(data.content);
    }
    if (data.tags !== undefined) {
      updates.push(`tags = $${paramCount++}`);
      values.push(data.tags);
    }

    if (updates.length === 0) {
      return this.findByIdAndUserId(id, userId);
    }

    values.push(id, userId);

    const result = await query(
      `UPDATE notes SET ${updates.join(', ')} 
       WHERE id = $${paramCount++} AND user_id = $${paramCount} 
       RETURNING *`,
      values
    );
    return (result.rows[0] as Note) || null;
  },

  // Delete note
  async delete(id: number, userId: number): Promise<boolean> {
    const result = await query(
      'DELETE FROM notes WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return (result.rowCount ?? 0) > 0;
  },

  // Get all unique tags for a user
  async getUserTags(userId: number): Promise<string[]> {
    const result = await query(
      `SELECT DISTINCT unnest(tags) as tag FROM notes WHERE user_id = $1 ORDER BY tag`,
      [userId]
    );
    return result.rows.map((row: { tag: string }) => row.tag);
  },

  // Search notes by title/content
  async search(userId: number, searchTerm: string): Promise<Note[]> {
    const result = await query(
      `SELECT * FROM notes 
       WHERE user_id = $1 AND (title ILIKE $2 OR content ILIKE $2) 
       ORDER BY updated_at DESC`,
      [userId, `%${searchTerm}%`]
    );
    return result.rows as Note[];
  },
};
