/* ----- Tema claro/escuro ----- */
const root = document.documentElement;
const btn = document.getElementById('temaBtn');
const escuroSistema = matchMedia('(prefers-color-scheme: dark)');

function temaAtual() {
    return root.dataset.theme || (escuroSistema.matches ? 'dark' : 'light');
}

function aplicarTema(modo) {
    root.dataset.theme = modo;
    if (btn) {
        btn.dataset.modo = modo;
        btn.setAttribute('aria-label', modo === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro');
    }
}

try {
    const salvo = localStorage.getItem('bko-tema');
    aplicarTema(salvo || (escuroSistema.matches ? 'dark' : 'light'));
} catch (e) {
    aplicarTema('dark');
}

if (btn) {
    btn.addEventListener('click', () => {
        const novo = temaAtual() === 'dark' ? 'light' : 'dark';
        aplicarTema(novo);
        try { localStorage.setItem('bko-tema', novo); } catch (e) {}
    });
}

escuroSistema.addEventListener('change', (e) => {
    try {
        if (!localStorage.getItem('bko-tema')) {
            aplicarTema(e.matches ? 'dark' : 'light');
        }
    } catch (err) {}
});

/* ----- Animação de digitação contínua (mesmo comportamento do typed.js) ----- */
function iniciarDigitacaoLoop(seletor, opcoes) {
    const el = document.querySelector(seletor);
    if (!el) return;

    const {
        strings,
        typeSpeed = 80,
        backSpeed = 50,
        startDelay = 500,
        backDelay = 2000,
        limparInicio = false
    } = opcoes;

    const humanizar = (vel) => Math.round(Math.random() * vel / 2) + vel;
    let indexString = 0;

    el.style.minHeight = '1.2em';

    function digitar(texto, pos) {
        if (pos <= texto.length) {
            el.textContent = texto.slice(0, pos);
            setTimeout(() => digitar(texto, pos + 1), humanizar(typeSpeed));
        } else {
            setTimeout(() => apagar(texto, texto.length), backDelay);
        }
    }

    function apagar(texto, pos) {
        if (pos >= 0) {
            el.textContent = texto.slice(0, pos);
            setTimeout(() => apagar(texto, pos - 1), humanizar(backSpeed));
        } else {
            indexString = (indexString + 1) % strings.length;
            setTimeout(() => digitar(strings[indexString], 0), 200);
        }
    }

    if (limparInicio) {
        el.textContent = '';
        setTimeout(() => digitar(strings[0], 0), startDelay);
    } else {
        const textoInicial = el.textContent.trim();
        setTimeout(() => {
            if (textoInicial.length > 0) {
                // Apaga o texto inicial antes de começar o loop, igual ao typed.js
                indexString = strings.length - 1;
                apagar(textoInicial, textoInicial.length);
            } else {
                digitar(strings[0], 0);
            }
        }, startDelay);
    }
}

// Navigation & Smooth Scrolling
class Navigation {
    constructor() {
        this.nav = document.querySelector('.nav');
        this.navToggle = document.querySelector('.nav-toggle');
        this.navLinks = document.querySelector('.nav-links');

        this.init();
    }

    init() {
        this.setupScrollEffect();
        this.setupSmoothScrolling();
        this.setupMobileMenu();
        this.setupActiveNavLinks();
    }

    setupScrollEffect() {
        let lastScroll = 0;

        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;

            this.nav.classList.toggle('scrolled', currentScroll > 80);

            if (window.innerWidth <= 768) {
                if (currentScroll > lastScroll && currentScroll > 100) {
                    this.nav.style.transform = 'translateY(-100%)';
                } else {
                    this.nav.style.transform = 'translateY(0)';
                }
            } else {
                this.nav.style.transform = 'translateY(0)';
            }

            lastScroll = currentScroll;
        });
    }

    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));

                if (target) {
                    const offsetTop = target.offsetTop - 80;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });

                    this.closeMobileMenu();
                }
            });
        });
    }

    setupMobileMenu() {
        if (this.navToggle) {
            this.navToggle.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }

        document.addEventListener('click', (e) => {
            if (!this.nav.contains(e.target)) {
                this.closeMobileMenu();
            }
        });
    }

    toggleMobileMenu() {
        this.navLinks.classList.toggle('active');
        this.navToggle.classList.toggle('active');
        document.body.classList.toggle('nav-open');
    }

    closeMobileMenu() {
        this.navLinks.classList.remove('active');
        this.navToggle.classList.remove('active');
        document.body.classList.remove('nav-open');
    }

    setupActiveNavLinks() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

        const observerOptions = {
            root: null,
            rootMargin: '-50% 0px -50% 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');

                    navLinks.forEach(link => link.classList.remove('active'));

                    const activeLink = document.querySelector(`.nav-links a[href="#${id}"]`);
                    if (activeLink) {
                        activeLink.classList.add('active');
                    }
                }
            });
        }, observerOptions);

        sections.forEach(section => observer.observe(section));
    }
}

// Animation on Scroll
class AnimationOnScroll {
    constructor() {
        this.observerOptions = {
            root: null,
            rootMargin: '0px 0px -80px 0px',
            threshold: 0.1
        };

        this.init();
    }

    init() {
        this.observer = new IntersectionObserver(this.handleIntersection.bind(this), this.observerOptions);
        this.observeElements();
    }

    observeElements() {
        const elements = document.querySelectorAll('.card, .section-title');

        elements.forEach(el => {
            el.classList.add('reveal');
            this.observer.observe(el);
        });
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                this.observer.unobserve(entry.target);
            }
        });
    }
}

// Parallax Effect
class ParallaxEffect {
    constructor() {
        this.elements = document.querySelectorAll('.hero-image, .profile-img');
        this.init();
    }

    init() {
        if (window.innerWidth > 768 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            window.addEventListener('scroll', this.handleScroll.bind(this));
        }
    }

    handleScroll() {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.3;

        this.elements.forEach(element => {
            element.style.transform = `translateY(${rate}px)`;
        });
    }
}

// Performance Optimization
class PerformanceOptimizer {
    constructor() {
        this.init();
    }

    init() {
        this.lazyLoadImages();
        this.preloadCriticalResources();
    }

    lazyLoadImages() {
        const images = document.querySelectorAll('img[data-src]');

        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    preloadCriticalResources() {
        const profileImg = new Image();
        profileImg.src = 'octopus.png';
    }
}

let navInstance;

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Inicia a animação contínua do título e subtítulo
    setTimeout(() => {
        iniciarDigitacaoLoop('#typed-title', {
            strings: ['BackOffice', 'BKO'],
            typeSpeed: 100,
            backSpeed: 70,
            startDelay: 800,
            backDelay: 3000,
            limparInicio: true
        });

        setTimeout(() => {
            iniciarDigitacaoLoop('#typed-subtitle', {
                strings: ['Automação', 'Calculadoras'],
                typeSpeed: 60,
                backSpeed: 40,
                startDelay: 500,
                backDelay: 2000,
                limparInicio: false
            });
        }, 2500);
    }, 100);

    navInstance = new Navigation();
    new AnimationOnScroll();
    new ParallaxEffect();
    new PerformanceOptimizer();
});

// Keyboard navigation support
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        navInstance?.closeMobileMenu();
    }

    if (e.altKey) {
        const sections = ['home', 'menu'];
        const currentSection = document.querySelector('.nav-links a.active')?.getAttribute('href')?.substring(1) || 'home';
        const currentIndex = sections.indexOf(currentSection);

        if (e.key === 'ArrowDown' && currentIndex < sections.length - 1) {
            document.querySelector(`#${sections[currentIndex + 1]}`).scrollIntoView({ behavior: 'smooth' });
        } else if (e.key === 'ArrowUp' && currentIndex > 0) {
            document.querySelector(`#${sections[currentIndex - 1]}`).scrollIntoView({ behavior: 'smooth' });
        }
    }
});

// Loading animation
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    document.body.style.opacity = '1';

    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        heroContent.style.opacity = '0';
        heroContent.style.transform = 'translateY(30px)';

        setTimeout(() => {
            heroContent.style.transition = 'opacity 1s ease, transform 1s ease';
            heroContent.style.opacity = '1';
            heroContent.style.transform = 'translateY(0)';
        }, 300);
    }
});
