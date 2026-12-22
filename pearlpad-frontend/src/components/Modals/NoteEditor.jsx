import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Bold,
    Italic,
    Underline,
    Strikethrough,
    List,
    ListOrdered,
    CheckSquare,
    Palette
} from 'lucide-react';

const FONT_OPTIONS = [
    { label: 'Inter (Sans)', value: 'Inter, system-ui, sans-serif' },
    { label: 'Consolas', value: 'Consolas, monospace' },
    { label: 'Serif', value: 'Georgia, Cambria, serif' },
    { label: 'JetBrains Mono', value: 'JetBrains Mono, monospace' },
    { label: 'Handwritten', value: 'cursive' }
];

const SIZE_OPTIONS = [
    { label: 'Small', value: '1' },
    { label: 'Normal', value: '3' },
    { label: 'Medium', value: '4' },
    { label: 'Large', value: '5' },
    { label: 'Heading', value: '6' }
];

const COLOR_SWATCHES = [
    { label: 'Slate', value: '#0F172A' },
    { label: 'Indigo', value: '#4F46E5' },
    { label: 'Blue', value: '#2563EB' },
    { label: 'Emerald', value: '#10B981' },
    { label: 'Amber', value: '#D97706' },
    { label: 'Crimson', value: '#DC2626' },
    { label: 'Purple', value: '#9333EA' },
    { label: 'Muted', value: '#64748B' }
];

const ALLOWED_TAGS = new Set([
    'P', 'DIV', 'BR', 'SPAN', 'FONT',
    'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'DEL',
    'UL', 'OL', 'LI', 'H1', 'H2', 'H3', 'BLOCKQUOTE', 'CODE', 'PRE',
    'INPUT'
]);

const ALLOWED_STYLE_PROPS = new Set([
    'color',
    'background-color',
    'font-family',
    'font-size',
    'font-weight',
    'font-style',
    'text-decoration'
]);

const escapeHtml = (str = '') =>
    String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

let taskLabelIdCounter = 0;
const nextTaskLabelId = () => `note-task-label-${++taskLabelIdCounter}`;

const associateTaskCheckboxes = (rootEl) => {
    if (!rootEl) return;
    rootEl.querySelectorAll('.note-task-item').forEach((row) => {
        const checkbox = row.querySelector('input[type="checkbox"]');
        if (!checkbox) return;

        let textSpan = row.querySelector('.note-task-text');
        if (!textSpan) {
            textSpan = document.createElement('span');
            textSpan.className = 'note-task-text';
            Array.from(row.childNodes).forEach((child) => {
                if (child !== checkbox) {
                    textSpan.appendChild(child);
                }
            });
            row.appendChild(textSpan);
        }

        const existingId = textSpan.getAttribute('id');
        const safeId =
            existingId && /^note-task-label-[a-zA-Z0-9_-]+$/.test(existingId)
                ? existingId
                : nextTaskLabelId();
        textSpan.setAttribute('id', safeId);

        const taskText = (textSpan.textContent || '').replace(/\u200B/g, '').trim();
        checkbox.setAttribute('aria-labelledby', safeId);
        checkbox.setAttribute('aria-label', taskText || 'Task item');
    });

    rootEl.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
        if (!checkbox.getAttribute('aria-labelledby') && !checkbox.getAttribute('aria-label')) {
            checkbox.setAttribute('aria-label', 'Task item');
        }
    });
};

const createTaskRowElement = () => {
    const labelId = nextTaskLabelId();
    const taskRow = document.createElement('div');
    taskRow.className = 'note-task-item';
    taskRow.setAttribute('data-task-item', 'true');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'note-task-checkbox';
    checkbox.contentEditable = 'false';
    checkbox.setAttribute('aria-labelledby', labelId);
    checkbox.setAttribute('aria-label', 'Task item');

    const textSpan = document.createElement('span');
    textSpan.id = labelId;
    textSpan.className = 'note-task-text flex-1 outline-none';
    textSpan.innerHTML = '&#8203;';

    taskRow.appendChild(checkbox);
    taskRow.appendChild(textSpan);

    return { taskRow, textSpan };
};

export const sanitizeRichHtml = (rawHtml = '', options = {}) => {
    const { readOnlyCheckboxes = false } = options;
    if (typeof window === 'undefined' || !rawHtml) return '';
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');

    const cleanNode = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
            return document.createTextNode(node.textContent || '');
        }
        if (node.nodeType !== Node.ELEMENT_NODE) {
            return null;
        }

        const tag = node.tagName.toUpperCase();
        if (!ALLOWED_TAGS.has(tag)) {
            const fragment = document.createDocumentFragment();
            Array.from(node.childNodes).forEach((child) => {
                const cleaned = cleanNode(child);
                if (cleaned) fragment.appendChild(cleaned);
            });
            return fragment;
        }

        if (tag === 'INPUT') {
            if (node.getAttribute('type') !== 'checkbox') return null;
            const input = document.createElement('input');
            input.setAttribute('type', 'checkbox');
            input.setAttribute('class', 'note-task-checkbox');
            if (node.hasAttribute('checked') || node.checked) {
                input.setAttribute('checked', 'checked');
            }
            if (readOnlyCheckboxes) {
                input.setAttribute('disabled', 'disabled');
                input.setAttribute('tabindex', '-1');
                input.setAttribute('aria-disabled', 'true');
            }
            return input;
        }

        const el = document.createElement(tag.toLowerCase());

        if (tag === 'FONT') {
            const size = node.getAttribute('size');
            const color = node.getAttribute('color');
            const face = node.getAttribute('face');
            if (size && /^[1-7]$/.test(size)) el.setAttribute('size', size);
            if (color && /^#[0-9a-fA-F]{3,8}$|^[a-zA-Z]+$/.test(color)) el.setAttribute('color', color);
            if (face) el.setAttribute('face', face);
        }

        if (node.classList?.contains('note-task-item')) {
            el.className = 'note-task-item';
            el.setAttribute('data-task-item', 'true');
            if (node.getAttribute('data-checked') === 'true') {
                el.setAttribute('data-checked', 'true');
            }
        } else if (node.classList?.contains('note-task-text')) {
            el.className = 'note-task-text';
            const rawId = node.getAttribute('id');
            if (rawId && /^note-task-label-[a-zA-Z0-9_-]+$/.test(rawId)) {
                el.setAttribute('id', rawId);
            }
        }

        const rawStyle = node.getAttribute('style');
        if (rawStyle) {
            const safeDeclarations = [];
            rawStyle.split(';').forEach((decl) => {
                const [prop, ...valParts] = decl.split(':');
                if (!prop || valParts.length === 0) return;
                const cleanProp = prop.trim().toLowerCase();
                const cleanVal = valParts.join(':').trim();
                if (
                    ALLOWED_STYLE_PROPS.has(cleanProp) &&
                    !/url\s*\(|expression\s*\(|javascript:/i.test(cleanVal)
                ) {
                    safeDeclarations.push(`${cleanProp}: ${cleanVal}`);
                }
            });
            if (safeDeclarations.length > 0) {
                el.setAttribute('style', safeDeclarations.join('; '));
            }
        }

        Array.from(node.childNodes).forEach((child) => {
            const cleaned = cleanNode(child);
            if (cleaned) el.appendChild(cleaned);
        });

        return el;
    };

    const container = document.createElement('div');
    Array.from(doc.body.childNodes).forEach((child) => {
        const cleaned = cleanNode(child);
        if (cleaned) container.appendChild(cleaned);
    });
    associateTaskCheckboxes(container);
    return container.innerHTML;
};

const astNodeToHtml = (node) => {
    if (!node || typeof node !== 'object') return '';
    if (Array.isArray(node)) return node.map(astNodeToHtml).join('');

    if (node.type === 'text') {
        let html = escapeHtml(node.text || '');
        const marks = Array.isArray(node.marks) ? node.marks : [];
        marks.forEach((mark) => {
            if (mark.type === 'bold') html = `<strong>${html}</strong>`;
            else if (mark.type === 'italic') html = `<em>${html}</em>`;
            else if (mark.type === 'underline') html = `<u>${html}</u>`;
            else if (mark.type === 'strike') html = `<s>${html}</s>`;
            else if (mark.type === 'textStyle' && mark.attrs?.color) {
                const safeColor = escapeHtml(mark.attrs.color);
                html = `<span style="color: ${safeColor}">${html}</span>`;
            }
        });
        return html;
    }

    const childrenHtml = Array.isArray(node.content) ? astNodeToHtml(node.content) : '';
    const itemsHtml =
        !childrenHtml && Array.isArray(node.items)
            ? node.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')
            : childrenHtml;

    switch (node.type) {
        case 'doc':
            return childrenHtml;
        case 'paragraph':
            return `<p>${childrenHtml || '<br>'}</p>`;
        case 'bulletList':
            return itemsHtml ? `<ul>${itemsHtml}</ul>` : '';
        case 'orderedList':
            return itemsHtml ? `<ol>${itemsHtml}</ol>` : '';
        case 'listItem':
            return `<li>${childrenHtml}</li>`;
        case 'taskItem': {
            const isChecked = Boolean(node.checked);
            const taskText = childrenHtml || escapeHtml(node.text || '');
            return `<div class="note-task-item" data-task-item="true"${
                isChecked ? ' data-checked="true"' : ''
            }><input type="checkbox" class="note-task-checkbox"${
                isChecked ? ' checked="checked"' : ''
            } /><span class="note-task-text">${taskText}</span></div>`;
        }
        default:
            if (typeof node.text === 'string') return `<p>${escapeHtml(node.text)}</p>`;
            return childrenHtml;
    }
};

export const contentJsonToHtml = (content, fallbackText = '', options = {}) => {
    if (content && typeof content === 'object') {
        if (typeof content.html === 'string' && content.html.trim().length > 0) {
            return sanitizeRichHtml(content.html, options);
        }
        const fromAst = astNodeToHtml(content);
        if (fromAst.trim().length > 0) {
            return sanitizeRichHtml(fromAst, options);
        }
    }
    if (fallbackText) {
        return escapeHtml(fallbackText)
            .split(/\r?\n/)
            .map((line) => `<p>${line || '<br>'}</p>`)
            .join('');
    }
    return '';
};

const extractInlineText = (node) => {
    if (!node) return '';
    if (node.nodeType === Node.TEXT_NODE) {
        return (node.textContent || '').replace(/\u200B/g, '').replace(/\u00A0/g, ' ');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    if (node.tagName.toUpperCase() === 'BR') return '\n';
    if (node.tagName.toUpperCase() === 'INPUT') return '';
    return Array.from(node.childNodes).map(extractInlineText).join('');
};

export const extractPreviewTextFromElement = (rootEl) => {
    if (!rootEl) return '';
    const lines = [];

    const visitChildren = (parent) => {
        let inlineBuffer = '';
        const flushInline = () => {
            const trimmed = inlineBuffer.trim();
            if (trimmed) lines.push(trimmed);
            inlineBuffer = '';
        };

        Array.from(parent.childNodes).forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                inlineBuffer += (node.textContent || '')
                    .replace(/\u200B/g, '')
                    .replace(/\u00A0/g, ' ');
                return;
            }
            if (node.nodeType !== Node.ELEMENT_NODE) return;

            const tag = node.tagName.toUpperCase();

            if (node.classList?.contains('note-task-item')) {
                flushInline();
                const checkbox = node.querySelector('input[type="checkbox"]');
                const isChecked = Boolean(
                    checkbox?.checked ||
                    checkbox?.hasAttribute('checked') ||
                    node.getAttribute('data-checked') === 'true'
                );
                const text = extractInlineText(node).trim();
                lines.push(`${isChecked ? '☑' : '☐'} ${text}`.trimEnd());
                return;
            }

            if (tag === 'UL') {
                flushInline();
                Array.from(node.children).forEach((li) => {
                    if (li.tagName?.toUpperCase() === 'LI') {
                        const text = extractInlineText(li).trim();
                        if (text) lines.push(`• ${text}`);
                    }
                });
                return;
            }

            if (tag === 'OL') {
                flushInline();
                let idx = 1;
                Array.from(node.children).forEach((li) => {
                    if (li.tagName?.toUpperCase() === 'LI') {
                        const text = extractInlineText(li).trim();
                        if (text) lines.push(`${idx++}. ${text}`);
                    }
                });
                return;
            }

            if (tag === 'BR') {
                flushInline();
                return;
            }

            if (['P', 'DIV', 'H1', 'H2', 'H3', 'BLOCKQUOTE', 'PRE'].includes(tag)) {
                flushInline();
                const hasNestedBlocks = Array.from(node.children).some((child) =>
                    ['UL', 'OL', 'DIV', 'P'].includes(child.tagName?.toUpperCase()) ||
                    child.classList?.contains('note-task-item')
                );
                if (hasNestedBlocks) {
                    visitChildren(node);
                } else {
                    const text = extractInlineText(node);
                    text.split('\n').forEach((part) => {
                        const trimmed = part.trim();
                        if (trimmed) lines.push(trimmed);
                    });
                }
                return;
            }

            inlineBuffer += extractInlineText(node);
        });

        flushInline();
    };

    visitChildren(rootEl);
    return lines.join('\n').trim();
};

export const getFormattedPreviewText = (content, fallbackText = '') => {
    if (typeof window !== 'undefined' && content && typeof content === 'object') {
        const html = contentJsonToHtml(content, '');
        if (html) {
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const formatted = extractPreviewTextFromElement(doc.body);
            if (formatted) return formatted;
        }
    }
    return fallbackText || '';
};

const extractStructuredBlocks = (editorEl) => {
    const blocks = [];
    Array.from(editorEl.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = (node.textContent || '').trim();
            if (text) blocks.push({ type: 'paragraph', text });
            return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;

        if (node.classList?.contains('note-task-item')) {
            const checkbox = node.querySelector('input[type="checkbox"]');
            blocks.push({
                type: 'taskItem',
                checked: Boolean(checkbox?.checked || checkbox?.hasAttribute('checked')),
                text: (node.innerText || '').trim()
            });
            return;
        }

        const tag = node.tagName.toLowerCase();
        if (tag === 'ul' || tag === 'ol') {
            const items = Array.from(node.querySelectorAll('li')).map((li) =>
                (li.innerText || '').trim()
            );
            blocks.push({
                type: tag === 'ul' ? 'bulletList' : 'orderedList',
                items
            });
            return;
        }

        const text = (node.innerText || node.textContent || '').trim();
        if (text) {
            blocks.push({ type: 'paragraph', text });
        }
    });
    return blocks;
};

function NoteEditor({ initialContent = null, initialText = '', disabled = false, onChange }) {
    const editorRef = useRef(null);
    const colorPanelRef = useRef(null);
    const [activeFormats, setActiveFormats] = useState({
        bold: false,
        italic: false,
        underline: false,
        strikeThrough: false,
        insertUnorderedList: false,
        insertOrderedList: false
    });
    const [selectedFont, setSelectedFont] = useState(FONT_OPTIONS[0].value);
    const [selectedSize, setSelectedSize] = useState('3');
    const [activeColor, setActiveColor] = useState('#0F172A');
    const [showColors, setShowColors] = useState(false);

    const syncToolbarState = useCallback(() => {
        const editor = editorRef.current;
        if (!editor) return;
        const selection = document.getSelection();
        if (!selection || !selection.anchorNode || !editor.contains(selection.anchorNode)) {
            return;
        }
        try {
            setActiveFormats({
                bold: document.queryCommandState('bold'),
                italic: document.queryCommandState('italic'),
                underline: document.queryCommandState('underline'),
                strikeThrough: document.queryCommandState('strikeThrough'),
                insertUnorderedList: document.queryCommandState('insertUnorderedList'),
                insertOrderedList: document.queryCommandState('insertOrderedList')
            });
        } catch {
            // Ignore unsupported commandState environments
        }
    }, []);

    const emitChange = useCallback(() => {
        const editor = editorRef.current;
        if (!editor || typeof onChange !== 'function') return;

        editor.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
            if (checkbox.checked) {
                checkbox.setAttribute('checked', 'checked');
            } else {
                checkbox.removeAttribute('checked');
            }
        });
        associateTaskCheckboxes(editor);

        const plainText =
            extractPreviewTextFromElement(editor) ||
            (editor.innerText || '').replace(/\u00A0/g, ' ').trim();
        const cleanHtml = sanitizeRichHtml(editor.innerHTML);
        const blocks = extractStructuredBlocks(editor);

        onChange({
            content: {
                type: 'doc',
                version: 1,
                html: cleanHtml,
                content: blocks.map((block) => ({
                    type: block.type,
                    ...(block.checked !== undefined ? { checked: block.checked } : {}),
                    ...(block.items
                        ? {
                              items: block.items,
                              content: block.items.map((item) => ({
                                  type: 'listItem',
                                  content: [
                                      {
                                          type: 'paragraph',
                                          content: [{ type: 'text', text: item }]
                                      }
                                  ]
                              }))
                          }
                        : {}),
                    ...(block.text !== undefined
                        ? { content: [{ type: 'text', text: block.text }] }
                        : {})
                }))
            },
            contentText: plainText
        });
    }, [onChange]);

    useEffect(() => {
        const editor = editorRef.current;
        if (!editor) return;
        const initialHtml = contentJsonToHtml(initialContent, initialText);
        editor.innerHTML = initialHtml;
    }, [initialContent, initialText]);

    useEffect(() => {
        document.addEventListener('selectionchange', syncToolbarState);
        return () => document.removeEventListener('selectionchange', syncToolbarState);
    }, [syncToolbarState]);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (colorPanelRef.current && !colorPanelRef.current.contains(event.target)) {
                setShowColors(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    useEffect(() => {
        if (disabled) {
            setShowColors(false);
        }
        const editor = editorRef.current;
        if (!editor) return;
        editor.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
            checkbox.disabled = disabled;
        });
    }, [disabled]);

    const runCommand = (command, value = null) => {
        if (disabled) return;
        const editor = editorRef.current;
        if (!editor) return;
        editor.focus();
        document.execCommand(command, false, value);
        syncToolbarState();
        emitChange();
    };

    const insertCheckboxItem = () => {
        if (disabled) return;
        const editor = editorRef.current;
        if (!editor) return;
        editor.focus();

        const { taskRow, textSpan } = createTaskRowElement();

        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0 && editor.contains(selection.anchorNode)) {
            const range = selection.getRangeAt(0);
            range.collapse(false);
            range.insertNode(taskRow);
        } else {
            editor.appendChild(taskRow);
        }

        const nextRange = document.createRange();
        nextRange.selectNodeContents(textSpan);
        nextRange.collapse(false);
        selection?.removeAllRanges();
        selection?.addRange(nextRange);

        emitChange();
    };

    const handleEditorClick = (event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement && target.type === 'checkbox') {
            if (disabled) {
                event.preventDefault();
                return;
            }
            const row = target.closest('.note-task-item');
            if (row) {
                if (target.checked) {
                    row.setAttribute('data-checked', 'true');
                    target.setAttribute('checked', 'checked');
                } else {
                    row.removeAttribute('data-checked');
                    target.removeAttribute('checked');
                }
            }
            emitChange();
        }
    };

    const handleEditorKeyDown = (event) => {
        if (disabled) return;
        if (event.key !== 'Enter' || event.shiftKey) return;
        const selection = window.getSelection();
        if (!selection || !selection.anchorNode) return;

        const anchorEl =
            selection.anchorNode.nodeType === Node.ELEMENT_NODE
                ? selection.anchorNode
                : selection.anchorNode.parentElement;
        const currentTask = anchorEl?.closest?.('.note-task-item');
        if (!currentTask) return;

        event.preventDefault();
        const taskText = (currentTask.innerText || '').replace(/\u200B/g, '').trim();

        if (!taskText) {
            const paragraph = document.createElement('p');
            paragraph.innerHTML = '<br>';
            currentTask.replaceWith(paragraph);

            const range = document.createRange();
            range.setStart(paragraph, 0);
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);
            emitChange();
            return;
        }

        const { taskRow: nextTask, textSpan } = createTaskRowElement();
        currentTask.after(nextTask);

        const range = document.createRange();
        range.selectNodeContents(textSpan);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
        emitChange();
    };

    const toolbarBtnClass = (isActive) =>
        `p-1.5 rounded-md transition-colors duration-150 ${
            isActive
                ? 'bg-accent-soft text-accent'
                : 'text-muted hover:text-primary hover:bg-surface'
        }`;

    return (
        <div
            className={`border border-subtle rounded-xl overflow-hidden bg-surface focus-within:border-accent transition-colors duration-200 ${
                disabled ? 'opacity-60 pointer-events-none' : ''
            }`}
        >
            {/* Rich-Text Formatting Toolbar */}
            <fieldset
                disabled={disabled}
                className='bg-canvas border-b border-subtle px-3 py-2 flex flex-wrap items-center gap-1.5 min-w-0'
            >
                <select
                    aria-label='Font family'
                    value={selectedFont}
                    onChange={(e) => {
                        setSelectedFont(e.target.value);
                        runCommand('fontName', e.target.value);
                    }}
                    className='text-xs bg-surface border border-subtle rounded-md px-2 py-1 text-primary focus:outline-none focus:border-accent cursor-pointer'
                >
                    {FONT_OPTIONS.map((font) => (
                        <option key={font.label} value={font.value}>
                            {font.label}
                        </option>
                    ))}
                </select>

                <select
                    aria-label='Text size'
                    value={selectedSize}
                    onChange={(e) => {
                        setSelectedSize(e.target.value);
                        runCommand('fontSize', e.target.value);
                    }}
                    className='text-xs bg-surface border border-subtle rounded-md px-2 py-1 text-primary focus:outline-none focus:border-accent cursor-pointer'
                >
                    {SIZE_OPTIONS.map((size) => (
                        <option key={size.value} value={size.value}>
                            {size.label}
                        </option>
                    ))}
                </select>

                <span className='h-4 w-px bg-subtle mx-0.5' />

                <button
                    type='button'
                    title='Bold (Ctrl+B)'
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand('bold')}
                    className={toolbarBtnClass(activeFormats.bold)}
                >
                    <Bold size={15} />
                </button>
                <button
                    type='button'
                    title='Italic (Ctrl+I)'
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand('italic')}
                    className={toolbarBtnClass(activeFormats.italic)}
                >
                    <Italic size={15} />
                </button>
                <button
                    type='button'
                    title='Underline (Ctrl+U)'
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand('underline')}
                    className={toolbarBtnClass(activeFormats.underline)}
                >
                    <Underline size={15} />
                </button>
                <button
                    type='button'
                    title='Strikethrough'
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand('strikeThrough')}
                    className={toolbarBtnClass(activeFormats.strikeThrough)}
                >
                    <Strikethrough size={15} />
                </button>

                <span className='h-4 w-px bg-subtle mx-0.5' />

                {/* Color Picker */}
                <div className='relative' ref={colorPanelRef}>
                    <button
                        type='button'
                        title='Text color'
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setShowColors((prev) => !prev)}
                        className='p-1.5 rounded-md text-muted hover:text-primary hover:bg-surface transition-colors duration-150 flex flex-col items-center'
                    >
                        <Palette size={14} />
                        <span
                            className='w-3.5 h-0.5 rounded-full mt-0.5'
                            style={{ backgroundColor: activeColor }}
                        />
                    </button>
                    {showColors && (
                        <div className='absolute left-0 top-full mt-1.5 z-30 bg-surface border border-subtle rounded-xl shadow-lg p-2.5 flex items-center gap-1.5'>
                            {COLOR_SWATCHES.map((swatch) => (
                                <button
                                    key={swatch.value}
                                    type='button'
                                    title={swatch.label}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                        setActiveColor(swatch.value);
                                        runCommand('foreColor', swatch.value);
                                        setShowColors(false);
                                    }}
                                    className='w-5 h-5 rounded-full border border-subtle hover:scale-110 transition-transform'
                                    style={{ backgroundColor: swatch.value }}
                                />
                            ))}
                            <label
                                title='Custom color'
                                className='w-5 h-5 rounded-full border border-subtle overflow-hidden cursor-pointer flex items-center justify-center text-[10px] font-bold bg-canvas'
                            >
                                +
                                <input
                                    type='color'
                                    value={activeColor}
                                    onChange={(e) => {
                                        setActiveColor(e.target.value);
                                        runCommand('foreColor', e.target.value);
                                    }}
                                    className='sr-only'
                                />
                            </label>
                        </div>
                    )}
                </div>

                <span className='h-4 w-px bg-subtle mx-0.5' />

                <button
                    type='button'
                    title='Bullet list'
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand('insertUnorderedList')}
                    className={toolbarBtnClass(activeFormats.insertUnorderedList)}
                >
                    <List size={15} />
                </button>
                <button
                    type='button'
                    title='Numbered list'
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand('insertOrderedList')}
                    className={toolbarBtnClass(activeFormats.insertOrderedList)}
                >
                    <ListOrdered size={15} />
                </button>
                <button
                    type='button'
                    title='Insert checkbox item'
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={insertCheckboxItem}
                    className='p-1.5 rounded-md text-muted hover:text-primary hover:bg-surface transition-colors duration-150'
                >
                    <CheckSquare size={15} />
                </button>
            </fieldset>

            {/* Editable Rich-Text Surface */}
            <div
                ref={editorRef}
                role='textbox'
                aria-multiline='true'
                aria-disabled={disabled}
                aria-label='Note content editor'
                contentEditable={!disabled}
                suppressContentEditableWarning
                data-placeholder='Start writing your note... Use the toolbar above for fonts, sizes, colors, lists, and checkboxes.'
                onInput={disabled ? undefined : emitChange}
                onClick={handleEditorClick}
                onKeyDown={handleEditorKeyDown}
                className='note-editor-content min-h-[210px] max-h-[38vh] overflow-y-auto px-4 py-3 text-sm text-primary focus:outline-none leading-relaxed'
            />
        </div>
    );
}

export default NoteEditor;
