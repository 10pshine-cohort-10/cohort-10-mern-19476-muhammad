import { Router } from 'express';
import { NotesController } from '../modules/notes/notes.controller.js';
import { authMiddleware } from '../middlewares/auth/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { validateCreateNoteDto } from '../middlewares/notes/validateCreateNoteRequest.middleware.js';
import { validateUpdateNoteDto } from '../middlewares/notes/validateUpdateNoteRequest.middleware.js';

const router = new Router();
const notesController = new NotesController();

router.use(authMiddleware);

router.get('/', notesController.getAllNotes);
router.get('/:id', notesController.getNoteById);
router.post('/', validate(validateCreateNoteDto), notesController.createNote);
router.patch('/:id', validate(validateUpdateNoteDto), notesController.updateNote);
router.patch('/:id/pin', notesController.pinNote);
router.patch('/:id/archive', notesController.archiveNote);
router.patch('/:id/trash', notesController.trashNote);
router.delete('/:id', notesController.deleteNote);

export default router;
