'use strict';

export function addEventListenerWithCheck(element, event, handler) {
    const existingHandler = element['on' + event];
    if (existingHandler) {
        element.addEventListener(event, function(e) {
            existingHandler(e);
            handler(e);
        });
    } else {
        element.addEventListener(event, handler);
    }
}

export function getCurrentPage() {
    const path = window.location.pathname;
    const page = path.split('/').pop() || 'index.html';

    if (page === '' || page === 'index.html' || page.endsWith('/')) {
        return 'index.html';
    }

    return page;
}

export function highlightActiveMenuItem() {
    const currentPage = getCurrentPage();
    const navLinks = document.querySelectorAll('.nav-links a');

    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');

        const linkPage = linkHref.replace('.html', '').replace('#', '');
        const currentPageClean = currentPage.replace('.html', '').replace('index', '');
        if ((currentPageClean === '' && linkHref === 'index.html') ||
            (currentPageClean === '' && linkHref === '#') ||
            (linkHref === currentPage) ||
            (linkHref.includes(currentPageClean) && currentPageClean !== '') ||
            (currentPageClean !== '' && linkHref === `#${currentPageClean}`)) {
            link.classList.add('active');
        }
    });
}

export function displayLoadTime() {
    const loadTime = performance.now();
    const footer = document.querySelector('footer');

    if (footer) {
        const loadTimeElement = document.createElement('div');
        loadTimeElement.className = 'load-time-info';
        loadTimeElement.innerHTML = `Время загрузки страницы: ${loadTime.toFixed(2)} мс`;
        loadTimeElement.style.cssText = `
            text-align: center;
            padding: 10px;
            background: var(--color-dark-gray);
            color: var(--color-white);
            font-size: 14px;
            border-top: 1px solid var(--color-steel-gray);
        `;

        const lastChild = footer.lastElementChild;
        if (lastChild && lastChild.tagName === 'P') {
            footer.insertBefore(loadTimeElement, lastChild);
        } else {
            footer.appendChild(loadTimeElement);
        }
    }
}

export function initEventHandlers() {
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        const originalTransition = link.style.transition;

        link.style.transition = 'all 0.3s ease';

        addEventListenerWithCheck(link, 'mouseenter', function(e) {
            this.style.transform = 'translateY(-2px)';
            this.style.color = 'var(--color-accent-blue)';
        });

        addEventListenerWithCheck(link, 'mouseleave', function(e) {
            this.style.transform = 'translateY(0)';
            if (!this.classList.contains('active')) {
                this.style.color = '';
            }
        });
    });

    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        addEventListenerWithCheck(button, 'mouseenter', function(e) {
            this.style.transform = 'scale(1.05)';
        });

        addEventListenerWithCheck(button, 'mouseleave', function(e) {
            this.style.transform = 'scale(1)';
        });

        addEventListenerWithCheck(button, 'click', function(e) {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
}

export function initializeSite() {
    const pageLoadStart = performance.now();

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            highlightActiveMenuItem();
            initEventHandlers();
        });
    } else {
        highlightActiveMenuItem();
        initEventHandlers();
    }

    window.addEventListener('load', function() {
        displayLoadTime();
    });
}