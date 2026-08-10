// js/pages/BasePage.js
import eventBus from '../core/EventBus.js';
import ui from '../ui/UI.js';

class BasePage {
    constructor() {
        this.container = document.getElementById('mainContent');
        this.eventBus = eventBus;
        this.ui = ui;
        this._subscriptions = [];
    }

    render() {
        throw new Error('Метод render() должен быть переопределен');
    }

    subscribe(event, callback) {
        const unsubscribe = this.eventBus.subscribe(event, callback);
        this._subscriptions.push(unsubscribe);
        return unsubscribe;
    }

    destroy() {
        this._subscriptions.forEach(unsubscribe => unsubscribe());
        this._subscriptions = [];
    }

    setPageTitle(title) {
        const titleEl = document.querySelector('.header-title');
        if (titleEl) titleEl.textContent = title;
    }

    updateGreeting() {
        const greetingEl = document.getElementById('greetingText');
        if (greetingEl) greetingEl.textContent = this.ui.getGreeting();
    }

    updateAvatar() {
        this.ui.updateHeaderAvatar();
    }

    toast(message, type = 'info', duration = 3000) {
        this.ui.toast(message, type, duration);
    }

    clear() {
        if (this.container) {
            this.container.innerHTML = '';
        }
    }

    renderHTML(html) {
        if (this.container) {
            this.container.innerHTML = html;
        }
        return this.container;
    }

    find(selector) {
        return this.container ? this.container.querySelector(selector) : null;
    }

    findAll(selector) {
        return this.container ? this.container.querySelectorAll(selector) : [];
    }
}

export default BasePage;
