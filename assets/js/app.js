(() => {
    'use strict';

    const root = document.documentElement;
    const THEME_KEY = 'sekolahpro-theme';

    const applyTheme = (theme) => {
        root.setAttribute('data-theme', theme);
        document.querySelectorAll('.theme-toggle').forEach((btn) => {
            btn.setAttribute('aria-label', theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
            btn.setAttribute('title', theme === 'dark' ? 'Mode terang' : 'Mode gelap');
        });
    };

    try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'dark' || saved === 'light') {
            applyTheme(saved);
        } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            applyTheme('dark');
        }
    } catch (e) {
        /* prefers-color-scheme fallback */
    }

    document.addEventListener('click', (event) => {
        const toggle = event.target.closest('.theme-toggle');
        if (toggle) {
            event.preventDefault();
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
        }

        const sideToggle = event.target.closest('[data-side-toggle]');
        if (sideToggle) {
            const shell = document.querySelector('.portal-shell, .admin-shell');
            if (shell) {
                shell.classList.toggle('side-open');
                const scrim = shell.querySelector('.side-scrim');
                if (scrim) scrim.classList.toggle('is-open');
            }
        }

        const navToggle = event.target.closest('.nav-toggle');
        if (navToggle) {
            const list = document.querySelector('.nav-links');
            if (list) {
                const open = list.classList.toggle('is-open');
                navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            }
        }

        const scrim = event.target.closest('.side-scrim');
        if (scrim) {
            const shell = scrim.closest('.portal-shell, .admin-shell');
            if (shell) {
                shell.classList.remove('side-open');
                scrim.classList.remove('is-open');
            }
        }
    });

    /* Confirm dialog for forms with data-confirm */
    const modal = document.getElementById('confirm-modal');
    const modalText = document.getElementById('confirm-modal-text');
    const modalYes = document.getElementById('confirm-modal-yes');
    let pendingForm = null;

    document.addEventListener('submit', (event) => {
        const form = event.target;
        if (!form.matches('form[data-confirm]') || form.dataset.confirmed === '1') return;

        event.preventDefault();
        pendingForm = form;
        if (modal && modalText) {
            modalText.textContent = form.dataset.confirm;
            modal.classList.add('is-open');
            modalYes && modalYes.focus();
        } else if (window.confirm(form.dataset.confirm)) {
            form.dataset.confirmed = '1';
            form.submit();
        }
    });

    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal || event.target.closest('[data-modal-close]')) {
                modal.classList.remove('is-open');
                pendingForm = null;
            }
            if (event.target === modalYes && pendingForm) {
                pendingForm.dataset.confirmed = '1';
                modal.classList.remove('is-open');
                pendingForm.requestSubmit ? pendingForm.requestSubmit() : pendingForm.submit();
                pendingForm = null;
            }
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                modal.classList.remove('is-open');
                pendingForm = null;
            }
        });
    }

    /* Hero slider */
    const slider = document.querySelector('[data-slider]');
    if (slider) {
        const slides = Array.from(slider.querySelectorAll('.hero-slide'));
        const dots = Array.from(slider.querySelectorAll('.slider-dots button'));
        let index = 0;
        let timer = null;

        const show = (next) => {
            index = (next + slides.length) % slides.length;
            slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
            dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
        };

        const start = () => {
            if (slides.length < 2) return;
            stop();
            timer = setInterval(() => show(index + 1), 6500);
        };
        const stop = () => timer && clearInterval(timer);

        dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); start(); }));
        slider.addEventListener('mouseenter', stop);
        slider.addEventListener('mouseleave', start);
        show(0);
        start();
    }

    /* Auto-dismiss flash messages */
    document.querySelectorAll('[data-autohide]').forEach((el) => {
        window.setTimeout(() => {
            el.style.transition = 'opacity .4s ease, transform .4s ease';
            el.style.opacity = '0';
            el.style.transform = 'translateY(-6px)';
            window.setTimeout(() => el.remove(), 420);
        }, 7000);
    });

    /* File field feedback */
    document.querySelectorAll('input[type="file"]').forEach((input) => {
        input.addEventListener('change', () => {
            const target = document.querySelector(input.dataset.fileTarget || '');
            if (target) {
                target.textContent = input.files && input.files[0] ? input.files[0].name : '';
            }
        });
    });

    /* Auto-submit filters */
    document.querySelectorAll('form[data-auto-submit] select').forEach((select) => {
        select.addEventListener('change', () => select.form && select.form.submit());
    });

    /* Scroll reveal for sections */
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'none';
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });

        document.querySelectorAll('[data-reveal]').forEach((el) => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(14px)';
            el.style.transition = 'opacity .5s ease, transform .5s ease';
            observer.observe(el);
        });
    }
})();
