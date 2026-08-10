// js/pages/SettingsPage.js
import BasePage from './BasePage.js';
import theme from '../ui/Theme.js';
import eventBus from '../core/EventBus.js';
import ui from '../ui/UI.js';

class SettingsPage extends BasePage {
    constructor() {
        super();
        this.subscribe('themeChanged', () => this.render());
        this.subscribe('darkModeToggled', () => this.render());
    }

    render() {
        this.clear();
        this.setPageTitle('Настройки');

        const isDark = theme.isDarkMode();
        const currentTheme = theme.getCurrentTheme();

        const themeLabels = {
            default: 'По умолчанию',
            jade: 'Изумруд',
            ruby: 'Рубин',
            sapphire: 'Сапфир',
            amber: 'Янтарь',
            coral: 'Коралл',
            amethyst: 'Аметист'
        };

        const themeColors = {
            default: 'var(--card)',
            jade: '#00b894',
            ruby: '#e17055',
            sapphire: '#0984e3',
            amber: '#fdcb6e',
            coral: '#e17055',
            amethyst: '#a29bfe'
        };

        this.renderHTML(`
            <div class="card" style="max-width:500px; margin:0 auto;">
                <h3 style="font-size:20px; font-weight:600; margin-bottom:20px;">⚙️ Настройки</h3>
                <div style="display:grid; gap:20px;">
                    <div class="form-group">
                        <label class="input-label">Тёмный режим</label>
                        <div style="display:flex; align-items:center; gap:12px;">
                            <label class="switch">
                                <input type="checkbox" id="settingsDarkMode" ${isDark ? 'checked' : ''}>
                                <span class="slider"></span>
                            </label>
                            <span class="body-2" id="darkModeLabel">${isDark ? 'Вкл' : 'Выкл'}</span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="input-label">Цветовая тема</label>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            ${Object.keys(themeLabels).map(t => {
                                const isActive = currentTheme === t;
                                const textColor = t === 'amber' ? '#1a1a2e' : '#fff';
                                return `<span class="chip ${isActive ? 'active' : ''}" 
                                    data-theme="${t}" 
                                    style="background:${themeColors[t]}; color:${textColor}; 
                                           border-color:${isActive ? 'var(--primary)' : 'transparent'};">
                                    ${themeLabels[t]}
                                </span>`;
                            }).join('')}
                        </div>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                        <div class="form-group">
                            <label class="input-label">Экспорт данных</label>
                            <button class="btn btn-sm" id="exportDataBtn">📤 Скачать JSON</button>
                        </div>
                        <div class="form-group">
                            <label class="input-label">Импорт данных</label>
                            <input type="file" id="importDataInput" accept=".json" style="display:none;">
                            <button class="btn btn-sm btn-secondary" id="importDataBtn">📥 Загрузить JSON</button>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="input-label">Сбросить все данные</label>
                        <button class="btn btn-sm btn-danger" id="resetDataBtn">🗑 Сбросить всё</button>
                        <span class="caption-1 text-secondary">Все данные будут удалены безвозвратно</span>
                    </div>
                    <div class="btn-group" style="justify-content:flex-end;">
                        <button class="btn btn-secondary" id="settingsCloseBtn">Закрыть</button>
                    </div>
                </div>
            </div>
        `);

        const darkMode = this.find('#settingsDarkMode');
        if (darkMode) {
            darkMode.addEventListener('change', function() {
                const isDark = theme.toggleDarkMode();
                const label = document.getElementById('darkModeLabel');
                if (label) label.textContent = isDark ? 'Вкл' : 'Выкл';
            });
        }

        this.findAll('[data-theme]').forEach(chip => {
            chip.addEventListener('click', () => {
                const themeName = chip.dataset.theme;
                theme.setTheme(themeName);
                ui.toast('🎨 Тема: ' + themeLabels[themeName], 'info', 1500);
            });
        });

        const exportBtn = this.find('#exportDataBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                ui.exportData();
            });
        }

        const importInput = this.find('#importDataInput');
        const importBtn = this.find('#importDataBtn');
        if (importBtn && importInput) {
            importBtn.addEventListener('click', () => {
                importInput.click();
            });
            importInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    ui.importData(file);
                }
                importInput.value = '';
            });
        }

        const resetBtn = this.find('#resetDataBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                ui.resetData();
            });
        }

        const closeBtn = this.find('#settingsCloseBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                eventBus.publish('navigate', 'home');
            });
        }
    }
}

export default SettingsPage;
