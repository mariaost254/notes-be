import { Response, NextFunction } from 'express';
import { NotesService } from '../services';
import { AuthRequest } from '../middleware';

export const NotesController = {
  // GET /api/notes
  async getAll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      
      // Parse tags from query
      let tags: string[] | undefined;
      if (req.query.tags) {
        const tagsParam = req.query.tags;
        if (Array.isArray(tagsParam)) {
          tags = tagsParam.filter((t): t is string => typeof t === 'string');
        } else if (typeof tagsParam === 'string') {
          tags = tagsParam.split(',').map(t => t.trim());
        }
      }

      const notes = await NotesService.getNotes(userId, tags);
      
      res.json({ notes });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/notes/:id
  async getOne(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const noteId = parseInt(String(req.params.id), 10);

      const note = await NotesService.getNoteById(noteId, userId);
      
      if (!note) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }

      res.json({ note });
    } catch (error) {
      next(error);
    }
  },

  // POST /api/notes
  async create(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { title, content, tags } = req.body;

      const note = await NotesService.create(userId, { title, content, tags });
      
      res.status(201).json({ 
        message: 'Note created successfully',
        note 
      });
    } catch (error) {
      next(error);
    }
  },

  // PUT /api/notes/:id
  async update(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const noteId = parseInt(String(req.params.id), 10);
      const { title, content, tags } = req.body;

      const note = await NotesService.update(noteId, userId, { title, content, tags });
      
      if (!note) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }

      res.json({ 
        message: 'Note updated successfully',
        note 
      });
    } catch (error) {
      next(error);
    }
  },

  // DELETE /api/notes/:id
  async delete(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const noteId = parseInt(String(req.params.id), 10);

      const deleted = await NotesService.delete(noteId, userId);
      
      if (!deleted) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }

      res.json({ message: 'Note deleted successfully' });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/notes/tags
  async getTags(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const tags = await NotesService.getUserTags(userId);
      
      res.json({ tags });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/notes/search?q=searchterm
  async search(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const searchTerm = req.query.q as string;

      if (!searchTerm) {
        res.status(400).json({ error: 'Search term is required' });
        return;
      }

      const notes = await NotesService.search(userId, searchTerm);
      
      res.json({ notes });
    } catch (error) {
      next(error);
    }
  },
};
