export const NoteResponseDto = (note) => ({
    id: note.id,
    user_id: note.user_id,
    title: note.title,
    content: note.content,
    content_text: note.content_text,
    category: note.category,
    is_pinned: note.is_pinned,
    is_archived: note.is_archived,
    is_trash: note.is_trash,
    created_at: note.created_at,
    updated_at: note.updated_at
});
