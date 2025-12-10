// Configuration
const API_BASE_URL = {
    auth: 'http://localhost:3001',
    student: 'http://localhost:3002',
    fee: 'http://localhost:3003'
};

// Navigation
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

hamburger?.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
    });
});

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Active navigation on scroll
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Modal functionality
const loginModal = document.getElementById('loginModal');
const loginBtn = document.getElementById('loginBtn');
const getStartedBtn = document.getElementById('getStartedBtn');
const closeBtn = document.querySelector('.close');
const showSignup = document.getElementById('showSignup');

loginBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    loginModal.style.display = 'block';
});

getStartedBtn?.addEventListener('click', () => {
    loginModal.style.display = 'block';
});

closeBtn?.addEventListener('click', () => {
    loginModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === loginModal) {
        loginModal.style.display = 'none';
    }
});

showSignup?.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Sign up functionality will redirect to the Authentication Service');
    // In production, this would redirect to the auth service signup page
    window.open('http://localhost:3001/signup.html', '_blank');
});

// Login form submission
const loginForm = document.getElementById('loginForm');
loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_BASE_URL.auth}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            alert('Login successful!');
            loginModal.style.display = 'none';
            updateUIAfterLogin(data.user);
        } else {
            alert(data.message || 'Login failed. Please try again.');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Unable to connect to authentication service. Please ensure all services are running.');
    }
});

// Update UI after login
function updateUIAfterLogin(user) {
    loginBtn.textContent = `Welcome, ${user.name}`;
    loginBtn.style.cursor = 'default';
}

// Check if user is already logged in
window.addEventListener('load', () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    
    if (token && user) {
        updateUIAfterLogin(user);
    }
});

// Open service in new tab
function openService(service) {
    const token = localStorage.getItem('token');
    
    if (!token) {
        alert('Please login first to access this service');
        loginModal.style.display = 'block';
        return;
    }
    
    const urls = {
        student: `http://localhost:3002`,
        fee: `http://localhost:3003`,
        auth: `http://localhost:3001`
    };
    
    if (urls[service]) {
        window.open(urls[service], '_blank');
    }
}

// Contact form submission
const contactForm = document.querySelector('.contact-form');
contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for your message! We will get back to you soon.');
    contactForm.reset();
});

// Service cards animation on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
        }
    });
}, observerOptions);

document.querySelectorAll('.service-card').forEach(card => {
    observer.observe(card);
});

// Console message for developers
console.log('%c🎓 University Management System', 'color: #2563eb; font-size: 20px; font-weight: bold;');
console.log('%cMicroservices Architecture', 'color: #6b7280; font-size: 14px;');
console.log('%cServices: Authentication (3001) | Student Management (3002) | Fee Processing (3003)', 'color: #6b7280; font-size: 12px;');
