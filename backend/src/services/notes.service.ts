import { NoteModel, Note, CreateNoteDTO, UpdateNoteDTO } from '../models';
import { cacheService } from '../redis';

export const NotesService = {
  async create(userId: number, data: CreateNoteDTO): Promise<Note> {
    const note = await NoteModel.create(userId, data);
    await cacheService.invalidateUserCache(userId);
    
    return note;
  },

  async getNotes(userId: number, tags?: string[]): Promise<Note[]> {
    const cacheKey = cacheService.generateKey(userId, tags);
    const cached = await cacheService.get<Note[]>(cacheKey);
    if (cached) {
      return cached;
    }

    let notes: Note[];
    if (tags && tags.length > 0) {
      notes = await NoteModel.findByUserIdAndTags(userId, tags);
    } else {
      notes = await NoteModel.findByUserId(userId);
    }

    await cacheService.set(cacheKey, notes);

    return notes;
  },

  async getNoteById(id: number, userId: number): Promise<Note | null> {
    return NoteModel.findByIdAndUserId(id, userId);
  },

  async update(id: number, userId: number, data: UpdateNoteDTO): Promise<Note | null> {
    const note = await NoteModel.update(id, userId, data);
    
    if (note) {
      await cacheService.invalidateUserCache(userId);
    }
    
    return note;
  },

  async delete(id: number, userId: number): Promise<boolean> {
    const deleted = await NoteModel.delete(id, userId);
    
    if (deleted) {
      await cacheService.invalidateUserCache(userId);
    }
    
    return deleted;
  },

  async getUserTags(userId: number): Promise<string[]> {
    return NoteModel.getUserTags(userId);
  },

  async search(userId: number, searchTerm: string): Promise<Note[]> {
    return NoteModel.search(userId, searchTerm);
  },
};
