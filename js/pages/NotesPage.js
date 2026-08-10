// js/pages/NotesPage.js
import BasePage from './BasePage.js';
import data from '../core/Data.js';
import eventBus from '../core/EventBus.js';
import ui from '../ui/UI.js';

class NotesPage extends BasePage {
    constructor() {
        super();
        this.subscribe('dataChanged', () => this.render());
        this.subscribe('noteChanged', () => this.render());
    }

    render() {
        this.clear();
        this.setPageTitle('Заметки');

        const notes = data.notes;

        this.renderHTML(`
            <div class="section-header">
                <h2>Заметки</h2>
                <button class="btn" id="addNoteBtn">+ Новая заметка</button>
            </div>
            ${notes.length === 0 ? `
                <div class="tasks-empty">
                    <div class="empty-icon">📝</div>
                    <p>Заметок пока нет</p>
                    <p style="color:var(--text-secondary)">Создайте первую заметку</p>
                </div>
            ` : `
                ${notes.slice().reverse().map(note => {
                    const task = data.tasks.find(t => t.id === note.taskId);
                    return `
                        <div class="note-item" data-note-id="${note.id}">
                            <div class="note-text">
                                <div style="font-weight:500;">${note.text}</div>
                                <div class="note-date">
                                    ${this.ui.formatDate(note.createdAt, 'datetime')} 
                                    ${task ? '→ ' + task.title : ''}
                                </div>
                            </div>
                            <div class="note-actions">
                                <button class="btn btn-sm btn-secondary edit-note-btn" data-note-id="${note.id}">✏️</button>
                                <button class="btn btn-sm btn-danger delete-note-btn" data-note-id="${note.id}">🗑</button>
                            </div>
                        </div>
                    `;
                }).join('')}
            `}
        `);

        const addBtn = this.find('#addNoteBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                ui.openNoteModal();
            });
        }

        this.findAll('.edit-note-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                ui.openNoteModal(btn.dataset.noteId);
            });
        });

        this.findAll('.delete-note-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                ui.deleteNote(btn.dataset.noteId);
            });
        });

        this.findAll('.note-item').forEach(el => {
            el.addEventListener('click', (e) => {
                if (e.target.closest('button')) return;
                const noteId = el.dataset.noteId;
                if (noteId) ui.openNoteView(noteId);
            });
        });
    }
}

export default NotesPage;
