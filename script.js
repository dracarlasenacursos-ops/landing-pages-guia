/**
 * Landing Page - Do Silêncio ao Autocuidado
 * JavaScript com funcionalidades de conversão e UX
 * Dra. Carla Cristina Santos Sena
 */

// ============================================
// 1. SMOOTH SCROLL
// ============================================
document.querySelectorAll('a.smooth-scroll, a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        
        // Ignorar links externos e âncoras vazias
        if (!href || href === '#' || href.startsWith('http')) {
            return;
        }
        
        e.preventDefault();
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ============================================
// 2. SCROLL REVEAL ANIMATIONS
// ============================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observar elementos com fade-in-up
document.querySelectorAll('.fade-in-up').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.8s ease-out, transform 0.8s ease-out';
    observer.observe(el);
});

// Adicionar classe visible quando elemento entra na viewport
const style = document.createElement('style');
style.textContent = `
    .fade-in-up.visible {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
`;
document.head.appendChild(style);

// ============================================
// 3. CONTADOR DE USUÁRIOS (SOCIAL PROOF)
// ============================================
function animateCounter(element, target, duration = 2000) {
    const start = parseInt(element.textContent) || 0;
    const increment = (target - start) / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// Animar contador quando visível
const contadorElement = document.querySelector('.contador-usuarios');
if (contadorElement) {
    const contadorObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(contadorElement, 500, 2000);
                contadorObserver.unobserve(entry.target);
            }
        });
    });
    contadorObserver.observe(contadorElement);
}

// ============================================
// 4. TRACKING DE EVENTOS (Google Analytics / Facebook Pixel)
// ============================================
function trackEvent(eventName, eventData = {}) {
    // Google Analytics 4
    if (typeof gtag !== 'undefined') {
        gtag('event', eventName, eventData);
    }
    
    // Facebook Pixel
    if (typeof fbq !== 'undefined') {
        fbq('track', eventName, eventData);
    }
    
    // Console para debug
    console.log('Event tracked:', eventName, eventData);
}

// Tracking de cliques nos CTAs
document.querySelectorAll('.btn-cta').forEach(button => {
    button.addEventListener('click', function(e) {
        const buttonText = this.textContent.trim();
        const sectionId = this.closest('section')?.id || 'unknown';
        
        trackEvent('cta_click', {
            button_text: buttonText,
            section: sectionId,
            button_location: this.getAttribute('href')
        });
    });
});

// Tracking do botão de checkout principal
const checkoutButton = document.getElementById('btn-checkout');
if (checkoutButton) {
    checkoutButton.addEventListener('click', function() {
        trackEvent('InitiateCheckout', {
            content_name: 'Do Silêncio ao Autocuidado',
            content_category: 'Ebook',
            value: 67.90,
            currency: 'BRL'
        });
    });
}

// ============================================
// 5. TEMPO NA PÁGINA (ENGAJAMENTO)
// ============================================
let startTime = Date.now();
let engagementTracked = false;

function trackEngagement() {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000); // em segundos
    
    if (timeSpent > 30 && !engagementTracked) {
        trackEvent('engagement_30s', {
            time_on_page: timeSpent
        });
        engagementTracked = true;
    }
}

// Verificar engajamento a cada 10 segundos
setInterval(trackEngagement, 10000);

// Tracking ao sair da página
window.addEventListener('beforeunload', function() {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    trackEvent('page_exit', {
        time_on_page: timeSpent
    });
});

// ============================================
// 6. SCROLL DEPTH TRACKING
// ============================================
const scrollMilestones = [25, 50, 75, 90, 100];
const trackedMilestones = new Set();

function trackScrollDepth() {
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollPercent = ((scrollTop + windowHeight) / documentHeight) * 100;
    
    scrollMilestones.forEach(milestone => {
        if (scrollPercent >= milestone && !trackedMilestones.has(milestone)) {
            trackedMilestones.add(milestone);
            trackEvent('scroll_depth', {
                percent: milestone
            });
        }
    });
}

let scrollTimeout;
window.addEventListener('scroll', function() {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(trackScrollDepth, 100);
});

// ============================================
// 7. DETECÇÃO DE SAÍDA (EXIT INTENT)
// ============================================
let exitIntentShown = false;

document.addEventListener('mouseleave', function(e) {
    // Detectar quando o mouse sai pela parte superior da página
    if (e.clientY < 10 && !exitIntentShown) {
        exitIntentShown = true;
        trackEvent('exit_intent_detected');
        
        // Aqui você pode adicionar um modal de exit intent
        // showExitIntentModal();
    }
});

// ============================================
// 8. VALIDAÇÃO DE VÍDEO
// ============================================
const videoContainer = document.querySelector('.video-container');
if (videoContainer) {
    const iframe = videoContainer.querySelector('iframe');
    if (iframe) {
        // Tracking de play no vídeo (se usando YouTube/Vimeo)
        // Implementar conforme a plataforma de vídeo utilizada
    }
}

// ============================================
// 9. URGÊNCIA DINÂMICA (OPCIONAL)
// ============================================
// Contador regressivo para ofertas por tempo limitado
function startCountdown(targetDate) {
    const countdownElement = document.getElementById('countdown');
    if (!countdownElement) return;
    
    const timer = setInterval(function() {
        const now = new Date().getTime();
        const distance = targetDate - now;
        
        if (distance < 0) {
            clearInterval(timer);
            countdownElement.textContent = 'Oferta encerrada!';
            return;
        }
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        countdownElement.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }, 1000);
}

// Ativar countdown se necessário
// const offerEndDate = new Date('2026-12-31 23:59:59').getTime();
// startCountdown(offerEndDate);

// ============================================
// 10. PERFORMANCE - LAZY LOADING DE IMAGENS
// ============================================
if ('loading' in HTMLImageElement.prototype) {
    // Browser suporta lazy loading nativo
    document.querySelectorAll('img[data-src]').forEach(img => {
        img.src = img.dataset.src;
    });
} else {
    // Fallback para browsers antigos
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                imageObserver.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ============================================
// 11. PREVENÇÃO DE CLIQUE ACIDENTAL NO MOBILE
// ============================================
let lastTouchEnd = 0;
document.addEventListener('touchend', function(e) {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// ============================================
// 12. ANALYTICS - PÁGINA CARREGADA
// ============================================
window.addEventListener('load', function() {
    trackEvent('page_loaded', {
        page_title: document.title,
        referrer: document.referrer
    });
});

// ============================================
// 13. DETECÇÃO DE FONTE DE TRÁFEGO
// ============================================
function getTrafficSource() {
    const urlParams = new URLSearchParams(window.location.search);
    const utmSource = urlParams.get('utm_source');
    const utmMedium = urlParams.get('utm_medium');
    const utmCampaign = urlParams.get('utm_campaign');
    
    if (utmSource || utmMedium || utmCampaign) {
        return {
            source: utmSource,
            medium: utmMedium,
            campaign: utmCampaign
        };
    }
    
    const referrer = document.referrer;
    if (referrer.includes('facebook.com') || referrer.includes('fb.com')) {
        return { source: 'facebook', medium: 'social' };
    } else if (referrer.includes('instagram.com')) {
        return { source: 'instagram', medium: 'social' };
    } else if (referrer.includes('google.com')) {
        return { source: 'google', medium: 'organic' };
    }
    
    return { source: 'direct', medium: 'none' };
}

// Salvar fonte de tráfego
const trafficSource = getTrafficSource();
sessionStorage.setItem('traffic_source', JSON.stringify(trafficSource));
trackEvent('traffic_source_detected', trafficSource);

// ============================================
// 14. CONSOLE MESSAGE (BRANDING)
// ============================================
console.log(
    '%c🩺 Do Silêncio ao Autocuidado',
    'font-size: 20px; font-weight: bold; color: #A63737;'
);
console.log(
    '%cDra. Carla Cristina Santos Sena - Ginecologista',
    'font-size: 12px; color: #5C4A4A;'
);
console.log(
    '%cSe você está vendo isso, você é curiosa! Ótimo sinal. 😊',
    'font-size: 11px; color: #8A7A7A;'
);

// ============================================
// FIM DO SCRIPT
// ============================================

console.log('✅ Landing Page scripts loaded successfully');
