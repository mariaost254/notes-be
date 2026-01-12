import { Router } from 'express';
import { NotesController } from '../controllers';
import { 
  authMiddleware,
  createNoteValidation,
  updateNoteValidation,
  noteIdValidation,
  tagsQueryValidation,
  validate 
} from '../middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/notes/tags - Get all user's tags (must be before :id route)
router.get('/tags', NotesController.getTags);

// GET /api/notes/search - Search notes (must be before :id route)
router.get('/search', NotesController.search);

// GET /api/notes - Get all notes (with optional tag filter)
router.get(
  '/',
  tagsQueryValidation,
  validate,
  NotesController.getAll
);

// GET /api/notes/:id - Get single note
router.get(
  '/:id',
  noteIdValidation,
  validate,
  NotesController.getOne
);

// POST /api/notes - Create note
router.post(
  '/',
  createNoteValidation,
  validate,
  NotesController.create
);

// PUT /api/notes/:id - Update note
router.put(
  '/:id',
  updateNoteValidation,
  validate,
  NotesController.update
);

// DELETE /api/notes/:id - Delete note
router.delete(
  '/:id',
  noteIdValidation,
  validate,
  NotesController.delete
);

export default router;
