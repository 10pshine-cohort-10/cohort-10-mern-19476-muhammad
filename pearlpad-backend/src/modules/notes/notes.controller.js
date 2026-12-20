import { logger } from '../../config/logger.config.js';
import { NotesService } from './notes.service.js';
import { NoteResponseDto } from './dtos/noteResponse.dto.js';

export class NotesController {
    constructor() {
        this.notesService = new NotesService();
    };

    getNoteById = async (req, res, next) => {
        try {
            const userId = req.user.sub;
            const { id } = req.params;
            const note = await this.notesService.getNoteById(id, userId);
            logger.info({ userId, noteId: note.id }, 'Note fetched successfully');
            res.status(200).json({ data: NoteResponseDto(note) });
        } catch (error) {
            next(error);
        };
    };

    getAllNotes = async (req, res, next) => {
        try {
            const userId = req.user.sub;
            const notes = await this.notesService.getAllNotes(userId, req.query);
            logger.info({ userId, count: notes.length }, 'User notes fetched successfully');
            res.status(200).json({ data: notes.map(NoteResponseDto) });
        } catch (error) {
            next(error);
        };
    };

    createNote = async (req, res, next) => {
        try {
            const userId = req.user.sub;
            const data = req.body;
            const note = await this.notesService.createNote(userId, data);
            logger.info({ userId, noteId: note.id }, 'Note Created Successfully!');
            res.status(201).json({ data: NoteResponseDto(note) });
        } catch (error) {
            next(error);
        };
    };

    updateNote = async (req, res, next) => {
        try {
            const userId = req.user.sub;
            const { id } = req.params;
            const data = req.body;
            const note = await this.notesService.updateNote(id, userId, data);
            logger.info({ userId, noteId: note.id }, 'Note Updated Successfully!');
            res.status(200).json({ data: NoteResponseDto(note) });
        } catch (error) {
            next(error);
        };
    };

    pinNote = async (req, res, next) => {
        try {
            const userId = req.user.sub;
            const { id } = req.params;
            const note = await this.notesService.pinNote(id, userId);
            logger.info(
                { userId, noteId: note.id, is_pinned: note.is_pinned },
                'Note Pin Status Updated!'
            );
            res.status(200).json({ data: NoteResponseDto(note) });
        } catch (error) {
            next(error);
        };
    };

    archiveNote = async (req, res, next) => {
        try {
            const userId = req.user.sub;
            const { id } = req.params;
            const note = await this.notesService.archiveNote(id, userId);
            logger.info(
                { userId, noteId: note.id, is_archived: note.is_archived },
                'Note Archive Status Updated!'
            );
            res.status(200).json({ data: NoteResponseDto(note) });
        } catch (error) {
            next(error);
        };
    };

    trashNote = async (req, res, next) => {
        try {
            const userId = req.user.sub;
            const { id } = req.params;
            const note = await this.notesService.trashNote(id, userId);
            logger.info(
                { userId, noteId: note.id, is_trash: note.is_trash },
                'Note Trash Status Updated!'
            );
            res.status(200).json({ data: NoteResponseDto(note) });
        } catch (error) {
            next(error);
        };
    };

    deleteNote = async (req, res, next) => {
        try {
            const userId = req.user.sub;
            const { id } = req.params;
            const deleted = await this.notesService.deleteNote(id, userId);
            logger.info({ userId, noteId: deleted.id }, 'Note Deleted Permanently!');
            res.status(200).json({ message: 'Note Deleted Successfully!' });
        } catch (error) {
            next(error);
        };
    };
};
