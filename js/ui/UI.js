// js/ui/UI.js
import data from '../core/Data.js';
import eventBus from '../core/EventBus.js';

class UIManager {
    constructor() {
        this.initModals();
        this.initToast();
    }

    // ===== ИНИЦИАЛИЗАЦИЯ МОДАЛОК =====
    initModals() {
        this.modals = {
            task: document.getElementById('taskModal'),
            detail: document.getElementById('detailModal'),
            goal: document.getElementById('goalModal'),
            note: document.getElementById('noteModal'),
            noteView: document.getElementById('noteViewModal'),
            photoView: document.getElementById('photoViewModal'),
            photoDesc: document.getElementById('photoDescModal'),
            help: document.getElementById('helpModal'),
            settings: document.getElementById('settingsModal')
        };

        // Закрытие по клику на оверлей
        Object.values(this.modals).forEach(modal => {
            if (modal) {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        modal.classList.remove('open');
                    }
                });
            }
        });
    }

    // ===== ИНИЦИАЛИЗАЦИЯ ТОСТОВ =====
    initToast() {
        const container = document.createElement('div');
        container.id = 'toastContainer';
        container.style.cssText = `
            position: fixed;
            bottom: calc(var(--bottom-nav-height) + 80px + var(--safe-area-bottom));
            left: 50%;
            transform: translateX(-50%);
            z-index: 200;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            max-width: 90%;
            pointer-events: none;
        `;
        document.body.appendChild(container);
    }

    // ===== ТОСТЫ =====
    toast(message, type = 'info', duration = 3000) {
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, duration);
    }

    // ===== ФОРМАТИРОВАНИЕ ДАТ =====
    formatDate(date, format = 'short') {
        const d = new Date(date);
        const formats = {
            short: () => d.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            }),
            long: () => d.toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            }),
            weekday: () => d.toLocaleDateString('ru-RU', {
                weekday: 'long',
                day: 'numeric',
                month: 'long'
            }),
            datetime: () => d.toLocaleString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };
        return formats[format] ? formats[format]() : d.toLocaleDateString('ru-RU');
    }

    getGreeting() {
        const hour = new Date().getHours();
        if (hour < 12) return 'Доброе утро 👋';
        if (hour < 18) return 'Добрый день ☀️';
        return 'Добрый вечер 🌙';
    }

    // ===== ОТКРЫТИЕ/ЗАКРЫТИЕ МОДАЛОК =====
    openModal(name) {
        if (this.modals[name]) {
            this.modals[name].classList.add('open');
        }
    }

    closeModal(name) {
        if (this.modals[name]) {
            this.modals[name].classList.remove('open');
        }
    }

    // ===== ОБНОВЛЕНИЕ АВАТАРА =====
    updateHeaderAvatar() {
        const avatarEl = document.getElementById('avatarPreview');
        const profile = data.profile;
        
        if (avatarEl) {
            if (profile.avatar) {
                avatarEl.innerHTML = `
                    <img src="${profile.avatar}" alt="avatar">
                    <input type="file" id="avatarInput" accept="image/*" style="display:none;">
                `;
            } else {
                avatarEl.innerHTML = `
                    <span id="avatarInitials">${profile.name.charAt(0).toUpperCase()}</span>
                    <input type="file" id="avatarInput" accept="image/*" style="display:none;">
                `;
            }
        }
        
        const userNameEl = document.getElementById('userName');
        if (userNameEl) userNameEl.textContent = profile.name;
        
        const initialsEl = document.getElementById('avatarInitials');
        if (initialsEl) initialsEl.textContent = profile.name.charAt(0).toUpperCase();
    }

    // ===== ОТКРЫТИЕ МОДАЛКИ ЗАДАЧИ =====
    openTaskModal(taskId = null, preSelectedJournal = null) {
        const modal = this.modals.task;
        const form = document.getElementById('taskForm');
        const isEdit = !!taskId;
        const task = isEdit ? data.tasks.find(t => t.id === taskId) : null;

        document.querySelectorAll('#dayCheckboxes input[type="checkbox"]').forEach(cb => cb.checked = false);

        if (isEdit && task) {
            document.getElementById('modalTaskTitle').textContent = '✏️ Редактировать задачу';
            document.getElementById('modalSubmitBtn').textContent = 'Сохранить';
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskJournal').value = task.journal;
            document.getElementById('taskStart').value = task.startDate || task.date || '';
            document.getElementById('taskEnd').value = task.endDate || task.date || '';
            if (task.daysOfWeek && task.daysOfWeek.length) {
                task.daysOfWeek.forEach(d => {
                    const cb = document.querySelector(`#dayCheckboxes input[value="${d}"]`);
                    if (cb) cb.checked = true;
                });
            }
            document.getElementById('taskTime').value = task.time || '09:00';
            document.getElementById('taskDuration').value = task.duration || 30;
            document.getElementById('taskNote').value = task.note || '';
            document.getElementById('taskReminder').value = task.reminderMinutes || 0;
            document.getElementById('taskGoal').value = task.goalId || '';
        } else {
            document.getElementById('modalTaskTitle').textContent = '📝 Новая задача';
            document.getElementById('modalSubmitBtn').textContent = 'Создать';
            form.reset();
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('taskStart').value = today;
            document.getElementById('taskEnd').value = today;
            document.getElementById('taskTime').value = '09:00';
            document.getElementById('taskDuration').value = 30;
            document.getElementById('taskNote').value = '';
            document.getElementById('taskReminder').value = 0;
            document.getElementById('taskGoal').value = '';
            if (preSelectedJournal) {
                document.getElementById('taskJournal').value = preSelectedJournal;
            }
        }

        const goalSelect = document.getElementById('taskGoal');
        goalSelect.innerHTML = '<option value="">— нет —</option>';
        data.goals.forEach(g => {
            const opt = document.createElement('option');
            opt.value = g.id;
            opt.textContent = g.title;
            if (isEdit && task && task.goalId === g.id) opt.selected = true;
            goalSelect.appendChild(opt);
        });

        modal.classList.add('open');

        form.onsubmit = (e) => {
            e.preventDefault();
            const title = document.getElementById('taskTitle').value.trim();
            const journal = document.getElementById('taskJournal').value;
            const startDate = document.getElementById('taskStart').value;
            const endDate = document.getElementById('taskEnd').value;
            const daysOfWeek = Array.from(document.querySelectorAll('#dayCheckboxes input:checked'))
                .map(cb => Number(cb.value));
            const time = document.getElementById('taskTime').value;
            const duration = Number(document.getElementById('taskDuration').value);
            const note = document.getElementById('taskNote').value.trim();
            const reminder = Number(document.getElementById('taskReminder').value);
            const goalId = document.getElementById('taskGoal').value || null;

            if (!title || !startDate || !endDate || !time || duration <= 0) {
                this.toast('⚠️ Заполните все обязательные поля', 'error');
                return;
            }

            if (isEdit && task) {
                data.updateTask(taskId, {
                    title,
                    journal,
                    startDate,
                    endDate,
                    daysOfWeek,
                    time,
                    duration,
                    note,
                    reminderMinutes: reminder,
                    goalId
                });
                this.toast('✅ Задача обновлена!', 'success');
            } else {
                data.addTask({
                    title,
                    journal,
                    startDate,
                    endDate,
                    daysOfWeek,
                    time,
                    duration,
                    note,
                    reminderMinutes: reminder,
                    goalId
                });
                this.toast('✅ Задача создана!', 'success');
            }

            this.closeModal('task');
            eventBus.publish('taskChanged');
        };
    }

    // ===== ОТКРЫТИЕ ДЕТАЛЕЙ ЗАДАЧИ =====
    openTaskDetail(taskId) {
        const task = data.tasks.find(t => t.id === taskId);
        if (!task) {
            this.toast('Задача не найдена', 'error');
            return;
        }

        const content = document.getElementById('detailContent');
        const daysMap = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
        const daysStr = task.daysOfWeek && task.daysOfWeek.length > 0 ?
            task.daysOfWeek.map(d => daysMap[d]).join(', ') :
            'Каждый день';
        const journal = data.getJournalByName(task.journal);
        const icon = journal ? journal.icon : '📌';

        content.innerHTML = `
            <div class="task-detail-item"><span class="label">Название</span><span>${task.title}</span></div>
            <div class="task-detail-item"><span class="label">Журнал</span><span>${icon} ${task.journal}</span></div>
            <div class="task-detail-item"><span class="label">Период</span><span>${this.formatDate(task.startDate)} – ${this.formatDate(task.endDate)}</span></div>
            <div class="task-detail-item"><span class="label">Дни недели</span><span>${daysStr}</span></div>
            <div class="task-detail-item"><span class="label">Время</span><span>${task.time || '—'}</span></div>
            <div class="task-detail-item"><span class="label">Длительность</span><span>${task.duration || 0} мин</span></div>
            ${task.note ? `<div class="task-detail-item"><span class="label">Заметка</span><span>${task.note}</span></div>` : ''}
            ${task.reminderMinutes ? `<div class="task-detail-item"><span class="label">Напоминание</span><span>за ${task.reminderMinutes} мин</span></div>` : ''}
            ${task.goalId ? `<div class="task-detail-item"><span class="label">Цель</span><span>${data.goals.find(g => g.id === task.goalId)?.title || '—'}</span></div>` : ''}
        `;

        document.getElementById('detailDelete').dataset.taskId = taskId;
        document.getElementById('detailEdit').dataset.taskId = taskId;
        this.openModal('detail');
    }

    closeTaskDetail() {
        this.closeModal('detail');
    }

    deleteTask(taskId) {
        if (confirm('Удалить задачу?')) {
            data.deleteTask(taskId);
            this.toast('🗑 Задача удалена', 'info');
            this.closeTaskDetail();
            eventBus.publish('taskChanged');
        }
    }

    // ===== ЭКСПОРТ/ИМПОРТ =====
    exportData() {
        const dataToExport = data._data;
        const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'skillquest_backup.json';
        a.click();
        URL.revokeObjectURL(url);
        this.toast('📤 Данные экспортированы!', 'success');
    }

    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const imported = JSON.parse(e.target.result);
                if (imported.profile && imported.journals && imported.tasks !== undefined) {
                    data._data = imported;
                    data.save();
                    this.toast('📥 Данные импортированы!', 'success');
                    eventBus.publish('dataImported');
                } else {
                    this.toast('⚠️ Неверный формат файла', 'error');
                }
            } catch (err) {
                this.toast('⚠️ Ошибка чтения файла', 'error');
            }
        };
        reader.readAsText(file);
    }

    resetData() {
        if (confirm('Вы уверены, что хотите удалить ВСЕ данные? Это действие необратимо.')) {
            if (confirm('Ещё раз подтвердите: удалить все данные?')) {
                data.resetAllData();
                this.toast('🗑 Все данные удалены', 'error');
                setTimeout(() => location.reload(), 1000);
            }
        }
    }
}

const ui = new UIManager();
export default ui;
