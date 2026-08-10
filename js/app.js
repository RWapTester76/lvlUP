// js/app.js — ИСПРАВЛЕННЫЙ
import eventBus from './core/EventBus.js';
import data from './core/Data.js';
import ui from './ui/UI.js';
import theme from './ui/Theme.js';

// ✅ ПРАВИЛЬНЫЕ ПУТИ (без лишних pages/)
import HomePage from './pages/HomePage.js';
import CalendarPage from './pages/CalendarPage.js';
import JournalsPage from './pages/JournalsPage.js';
import GoalsPage from './pages/GoalsPage.js';
import ProfilePage from './pages/ProfilePage.js';
import NotesPage from './pages/NotesPage.js';
import GalleryPage from './pages/GalleryPage.js';
import SettingsPage from './pages/SettingsPage.js';

class App {
    constructor() {
        this.currentPage = null;
        this.currentPageName = 'home';
        this.pages = {
            home: HomePage,
            calendar: CalendarPage,
            journals: JournalsPage,
            goals: GoalsPage,
            profile: ProfilePage,
            notes: NotesPage,
            gallery: GalleryPage,
            settings: SettingsPage
        };

        this.init();
    }

    init() {
        this.subscribeToEvents();
        this.initNavigation();
        this.initFab();
        this.initAvatar();
        this.initHelp();
        this.initSettings();

        setInterval(() => {
            data.autoMissTasks();
        }, 60000);

        this.navigateTo('home');
    }

    subscribeToEvents() {
        eventBus.subscribe('navigate', (pageName) => {
            this.navigateTo(pageName);
        });

        eventBus.subscribe('dataChanged', () => {
            if (this.currentPage) {
                this.currentPage.render();
            }
        });

        eventBus.subscribe('taskChanged', () => {
            if (this.currentPage) {
                this.currentPage.render();
            }
            this.updateBadges();
        });

        eventBus.subscribe('goalChanged', () => {
            if (this.currentPage) {
                this.currentPage.render();
            }
            this.updateBadges();
        });

        eventBus.subscribe('navigateToJournal', (journalName) => {
            if (this.currentPage instanceof JournalsPage) {
                this.currentPage.navigateToJournal(journalName);
            } else {
                this.navigateTo('journals');
                setTimeout(() => {
                    if (this.currentPage instanceof JournalsPage) {
                        this.currentPage.navigateToJournal(journalName);
                    }
                }, 100);
            }
        });
    }

    initNavigation() {
        document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const page = item.dataset.page;
                this.navigateTo(page);
            });
        });
    }

    initFab() {
        const fab = document.getElementById('fabAdd');
        if (fab) {
            fab.addEventListener('click', () => {
                ui.openTaskModal();
            });
        }
    }

    initAvatar() {
        const avatarPreview = document.getElementById('avatarPreview');
        const avatarInput = document.getElementById('avatarInput');

        if (avatarPreview) {
            avatarPreview.addEventListener('click', (e) => {
                if (e.target.tagName !== 'INPUT') avatarInput.click();
            });
        }

        if (avatarInput) {
            avatarInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onload = (ev) => {
                    data.profile.avatar = ev.target.result;
                    data.save();
                    ui.updateHeaderAvatar();
                    if (this.currentPage) {
                        this.currentPage.render();
                    }
                    ui.toast('✅ Аватар обновлён', 'success');
                };
                reader.readAsDataURL(file);
            });
        }
    }

    initHelp() {
        const helpBtn = document.getElementById('helpBtn');
        if (helpBtn) {
            helpBtn.addEventListener('click', () => {
                ui.openModal('help');
            });
        }

        const helpModalClose = document.getElementById('helpModalClose');
        if (helpModalClose) {
            helpModalClose.addEventListener('click', () => {
                ui.closeModal('help');
            });
        }

        const helpCloseBtn = document.getElementById('helpCloseBtn');
        if (helpCloseBtn) {
            helpCloseBtn.addEventListener('click', () => {
                ui.closeModal('help');
            });
        }

        const helpModal = document.getElementById('helpModal');
        if (helpModal) {
            helpModal.addEventListener('click', (e) => {
                if (e.target === helpModal) {
                    ui.closeModal('help');
                }
            });
        }
    }

    initSettings() {
        const darkMode = document.getElementById('settingsDarkMode');
        if (darkMode) {
            darkMode.addEventListener('change', function() {
                const isDark = theme.toggleDarkMode();
                const label = document.getElementById('darkModeLabel');
                if (label) label.textContent = isDark ? 'Вкл' : 'Выкл';
            });
        }

        document.querySelectorAll('#settingsModal [data-theme]').forEach(chip => {
            chip.addEventListener('click', function() {
                const themeName = this.dataset.theme;
                theme.setTheme(themeName);
                ui.toast('🎨 Тема: ' + themeName, 'info', 1500);
            });
        });

        const exportBtn = document.getElementById('exportDataBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                ui.exportData();
            });
        }

        const importInput = document.getElementById('importDataInput');
        const importBtn = document.getElementById('importDataBtn');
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

        const resetBtn = document.getElementById('resetDataBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                ui.resetData();
            });
        }

        const settingsClose = document.getElementById('settingsModalClose');
        if (settingsClose) {
            settingsClose.addEventListener('click', () => {
                ui.closeModal('settings');
            });
        }

        const settingsCloseBtn = document.getElementById('settingsCloseBtn');
        if (settingsCloseBtn) {
            settingsCloseBtn.addEventListener('click', () => {
                ui.closeModal('settings');
            });
        }
    }

    navigateTo(pageName) {
        if (this.currentPage) {
            this.currentPage.destroy();
            this.currentPage = null;
        }

        this.currentPageName = pageName;

        document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.page === pageName);
        });

        const PageClass = this.pages[pageName];
        if (PageClass) {
            this.currentPage = new PageClass();
            this.currentPage.render();
        }

        this.updateBadges();
    }

    updateBadges() {
        const badge = document.getElementById('goalsBadge');
        if (badge) {
            const count = data.goals.filter(g => !g.achieved).length;
            badge.textContent = count;
            badge.className = 'badge' + (count > 0 ? ' show' : '');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
