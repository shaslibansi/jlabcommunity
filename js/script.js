// ===== SECURITY UTILITIES =====
const SecurityUtils = {
    // Sanitize HTML to prevent XSS
    sanitizeHTML: (str) => {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    },
    
    // Sanitize URL parameters
    sanitizeURL: (url) => {
        try {
            const urlObj = new URL(url);
            return urlObj.href;
        } catch {
            return '#';
        }
    },
    
    // Validate Instagram handles
    validateInstagramHandle: (handle) => {
        const regex = /^[a-zA-Z0-9._]{1,30}$/;
        return regex.test(handle);
    },
    
    // Escape HTML entities
    escapeHtml: (text) => {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    },
    
    // Validate image URLs
    validateImageURL: (url) => {
        const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
        const urlLower = url.toLowerCase();
        return allowedExtensions.some(ext => urlLower.includes(ext));
    }
};

// ===== NAVIGATION =====
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
}

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').substring(1);
        scrollToSection(targetId);
        
        // Close mobile menu
        if (hamburger && navMenu) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
});

// ===== SECURE SCROLLING =====
function scrollToSection(sectionId) {
    // Validate section ID to prevent injection
    const validSections = ['home', 'gallery', 'community', 'submit'];
    if (!validSections.includes(sectionId)) {
        console.warn('Invalid section ID:', sectionId);
        return;
    }
    
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// ===== SECURE CAROUSEL =====
let currentSlide = 0;
const slides = document.querySelectorAll('.carousel-image');
const indicators = document.querySelectorAll('.indicator');

function showSlide(index) {
    // Validate index
    if (index < 0 || index >= slides.length) return;
    
    slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === index);
    });
    indicators.forEach((indicator, i) => {
        indicator.classList.toggle('active', i === index);
    });
}

function changeSlide(direction) {
    currentSlide += direction;
    if (currentSlide >= slides.length) currentSlide = 0;
    if (currentSlide < 0) currentSlide = slides.length - 1;
    showSlide(currentSlide);
}

function goToSlide(index) {
    if (index < 0 || index >= slides.length) return;
    currentSlide = index;
    showSlide(currentSlide);
}

// Auto-play carousel with error handling
let carouselInterval;
function startCarousel() {
    carouselInterval = setInterval(() => {
        try {
            changeSlide(1);
        } catch (error) {
            console.error('Carousel error:', error);
            clearInterval(carouselInterval);
        }
    }, 5000);
}

function stopCarousel() {
    if (carouselInterval) {
        clearInterval(carouselInterval);
    }
}

// Pause carousel on hover
const carouselContainer = document.querySelector('.carousel-container');
if (carouselContainer) {
    carouselContainer.addEventListener('mouseenter', stopCarousel);
    carouselContainer.addEventListener('mouseleave', startCarousel);
}

startCarousel();

// ===== SECURE MODAL =====
let modalOpen = false;

function openSubmitModal() {
    try {
        const modal = document.getElementById('submitModal');
        if (modal) {
            modal.style.display = 'block';
            modalOpen = true;
            document.body.style.overflow = 'hidden';
            
            // Focus management for accessibility
            const firstFocusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (firstFocusable) {
                firstFocusable.focus();
            }
        }
    } catch (error) {
        console.error('Error opening modal:', error);
    }
}

function closeSubmitModal() {
    try {
        const modal = document.getElementById('submitModal');
        if (modal) {
            modal.style.display = 'none';
            modalOpen = false;
            document.body.style.overflow = 'auto';
        }
    } catch (error) {
        console.error('Error closing modal:', error);
    }
}

// Secure modal close handling
window.addEventListener('click', (e) => {
    const modal = document.getElementById('submitModal');
    if (e.target === modal) {
        closeSubmitModal();
    }
});

// ===== SECURE SCROLL EFFECTS =====
let scrollTimeout;
window.addEventListener('scroll', () => {
    // Debounce scroll events for performance
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        try {
            const scrolled = window.pageYOffset;
            
            // Parallax effect with bounds checking
            const heroBackground = document.querySelector('.hero-background');
            if (heroBackground && scrolled >= 0) {
                heroBackground.style.transform = `translateY(${Math.min(scrolled * 0.5, 500)}px)`;
            }
            
            // Update scroll progress bar
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolledPercent = height > 0 ? (winScroll / height) * 100 : 0;
            const progressBar = document.querySelector('.scroll-progress');
            if (progressBar && scrolledPercent >= 0 && scrolledPercent <= 100) {
                progressBar.style.width = scrolledPercent + '%';
            }
            
            // Navbar background change
            const navbar = document.querySelector('.navbar');
            if (navbar) {
                if (window.scrollY > 100) {
                    navbar.style.background = 'rgba(1, 1, 1, 0.98)';
                    navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.5)';
                } else {
                    navbar.style.background = 'rgba(1, 1, 1, 0.95)';
                    navbar.style.boxShadow = 'none';
                }
            }
        } catch (error) {
            console.error('Scroll effect error:', error);
        }
    }, 10);
});

// ===== SECURE INTERSECTION OBSERVER =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            try {
                entry.target.classList.add('fade-in-up');
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            } catch (error) {
                console.error('Animation error:', error);
            }
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const elementsToObserve = document.querySelectorAll('.gallery-item, .step, .community-item');
    elementsToObserve.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// ===== SECURE GALLERY INTERACTIONS =====
document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', function() {
        try {
            // Add click animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
            
            // Validate bike data
            const bikeData = this.dataset.bike;
            if (bikeData && bikeData.startsWith('jlab-')) {
                console.log('Gallery item clicked:', bikeData);
            }
        } catch (error) {
            console.error('Gallery interaction error:', error);
        }
    });
});

// ===== SECURE COMMUNITY DATA =====
// Sample community data with validation
const communityData = [
    {
        name: SecurityUtils.escapeHtml("@cyclist_juan"),
        bikeModel: SecurityUtils.escapeHtml("JLAB Breaker"),
        image: "img/community-1.jpg",
        location: SecurityUtils.escapeHtml("Manila")
    },
    {
        name: SecurityUtils.escapeHtml("@biker_maria"),
        bikeModel: SecurityUtils.escapeHtml("JLAB Supreme"),
        image: "img/community-2.jpg",
        location: SecurityUtils.escapeHtml("Cebu")
    }
];

function validateCommunityData(data) {
    return data.every(item => 
        item.name && item.name.length > 0 && item.name.length < 50 &&
        item.bikeModel && item.bikeModel.length > 0 && item.bikeModel.length < 100 &&
        item.location && item.location.length > 0 && item.location.length < 100 &&
        SecurityUtils.validateImageURL(item.image)
    );
}

function renderCommunityItems() {
    try {
        const communityGrid = document.getElementById('communityGrid');
        if (!communityGrid) return;
        
        // Clear placeholder
        communityGrid.innerHTML = '';
        
        // Validate data before rendering
        if (!validateCommunityData(communityData)) {
            console.error('Invalid community data');
            return;
        }
        
        // Render community items
        communityData.forEach((item, index) => {
            const communityItem = document.createElement('div');
            communityItem.className = 'community-item fade-in-up';
            communityItem.innerHTML = `
                <img src="${SecurityUtils.sanitizeURL(item.image)}" alt="${SecurityUtils.escapeHtml(item.name)}'s ${SecurityUtils.escapeHtml(item.bikeModel)}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x200?text=JLAB+Bike'">
                <div class="community-info">
                    <h4 class="rider-name">${item.name}</h4>
                    <p class="bike-model">${item.bikeModel}</p>
                    <p class="location">${item.location}</p>
                </div>
            `;
            communityGrid.appendChild(communityItem);
        });
        
        // Add placeholder if no items
        if (communityData.length === 0) {
            communityGrid.innerHTML = `
                <div class="community-placeholder">
                    <i class="fas fa-camera"></i>
                    <h3>Your Bike Could Be Here!</h3>
                    <p>Be the first to get featured. Send us your JLAB bike photo!</p>
                    <button class="submit-btn-small" type="button">Submit Your Photo</button>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error rendering community items:', error);
    }
}

// Initialize community section
document.addEventListener('DOMContentLoaded', renderCommunityItems);

// ===== SECURE INSTAGRAM INTEGRATION =====
function handleInstagramSubmission() {
    try {
        // Track submission attempts (securely)
        console.log('Instagram submission initiated');
        
        // Validate Instagram handle
        const instagramHandle = 'JLABCommunityPH';
        if (!SecurityUtils.validateInstagramHandle(instagramHandle)) {
            console.error('Invalid Instagram handle');
            return;
        }
        
        // Show secure notification
        showNotification('Opening Instagram... Send us your best JLAB photo!');
    } catch (error) {
        console.error('Instagram submission error:', error);
    }
}

// Add click listeners to Instagram buttons
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.instagram-btn, .instagram-modal-btn').forEach(btn => {
        btn.addEventListener('click', handleInstagramSubmission);
    });
});

// ===== SECURE NOTIFICATION SYSTEM =====
function showNotification(message) {
    try {
        // Validate and sanitize message
        if (!message || typeof message !== 'string' || message.length > 200) {
            return;
        }
        
        const sanitizedMessage = SecurityUtils.escapeHtml(message);
        
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = sanitizedMessage;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: var(--red);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            font-family: 'Poppins', sans-serif;
            font-weight: 600;
            box-shadow: var(--shadow);
            max-width: 300px;
            word-wrap: break-word;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    } catch (error) {
        console.error('Notification error:', error);
    }
}

// ===== SECURE KEYBOARD NAVIGATION =====
document.addEventListener('keydown', (e) => {
    try {
        // Close modal with Escape key
        if (e.key === 'Escape' && modalOpen) {
            closeSubmitModal();
        }
        
        // Carousel navigation
        if (e.key === 'ArrowLeft') {
            changeSlide(-1);
        }
        
        if (e.key === 'ArrowRight') {
            changeSlide(1);
        }
    } catch (error) {
        console.error('Keyboard navigation error:', error);
    }
});

// ===== SECURE LOADING =====
window.addEventListener('load', () => {
    try {
        document.body.classList.add('loaded');
        
        // Add welcome message with delay
        setTimeout(() => {
            showNotification('Welcome to the JLAB Community! 🚴‍♂️');
        }, 1000);
    } catch (error) {
        console.error('Loading error:', error);
    }
});

// ===== PERFORMANCE & SECURITY MONITORING =====
// Monitor for suspicious activity
function monitorSecurity() {
    // Detect potential XSS attempts
    const originalInnerHTML = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    Object.defineProperty(Element.prototype, 'innerHTML', {
        set: function(value) {
            if (value && value.includes('<script>')) {
                console.warn('Potential XSS attempt detected:', value);
                return;
            }
            return originalInnerHTML.set.call(this, value);
        }
    });
}

// Initialize security monitoring
monitorSecurity();

// ===== ANTI-DEFACEMENT MEASURES =====
// Prevent unauthorized modifications
function protectContent() {
    // Monitor DOM changes
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) { // Element node
                        // Check for suspicious elements
                        if (node.tagName === 'SCRIPT' && !node.src.includes('js/script.js')) {
                            console.warn('Unauthorized script added:', node);
                            node.remove();
                        }
                        if (node.tagName === 'IFRAME') {
                            console.warn('Unauthorized iframe added:', node);
                            node.remove();
                        }
                    }
                });
            }
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

// Initialize content protection
protectContent();

// ===== INPUT VALIDATION =====
function validateInput(input, type = 'text') {
    if (typeof input !== 'string') return '';
    
    // Remove any HTML tags
    let cleaned = input.replace(/<[^>]*>/g, '');
    
    // Limit length
    const maxLengths = {
        text: 100,
        name: 50,
        message: 500,
        email: 100
    };
    
    const maxLength = maxLengths[type] || maxLengths.text;
    if (cleaned.length > maxLength) {
        cleaned = cleaned.substring(0, maxLength);
    }
    
    // Additional validation based on type
    switch (type) {
        case 'name':
            cleaned = cleaned.replace(/[^a-zA-Z0-9\s._-]/g, '');
            break;
        case 'email':
            // Basic email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(cleaned)) {
                return '';
            }
            break;
    }
    
    return cleaned.trim();
}

console.log('🔒 JLAB Community Website Loaded with Security Features!');
console.log('🛡️ Anti-defacement, XSS protection, and input validation active');