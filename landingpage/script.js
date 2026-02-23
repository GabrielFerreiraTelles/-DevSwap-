// Mobile Menu Toggle - ReactBits Style
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const navLinks = document.querySelector('.nav-links');

if (mobileMenuToggle) {
  mobileMenuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    
    // Toggle icon between menu and X with smooth transition
    const icon = mobileMenuToggle.querySelector('i');
    if (navLinks.classList.contains('active')) {
      icon.style.transform = 'rotate(90deg)';
      setTimeout(() => {
        icon.classList.remove('ti-menu');
        icon.classList.add('ti-x');
        icon.style.transform = 'rotate(0deg)';
      }, 150);
    } else {
      icon.style.transform = 'rotate(90deg)';
      setTimeout(() => {
        icon.classList.remove('ti-x');
        icon.classList.add('ti-menu');
        icon.style.transform = 'rotate(0deg)';
      }, 150);
    }
  });
  
  // Close menu when clicking outside or on overlay
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && 
        !mobileMenuToggle.contains(e.target) && 
        navLinks.classList.contains('active')) {
      navLinks.classList.remove('active');
      const icon = mobileMenuToggle.querySelector('i');
      if (icon) {
        icon.style.transform = 'rotate(90deg)';
        setTimeout(() => {
          icon.classList.remove('ti-x');
          icon.classList.add('ti-menu');
          icon.style.transform = 'rotate(0deg)';
        }, 150);
      }
    }
  });
  
  // Close menu on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('active')) {
      navLinks.classList.remove('active');
      const icon = mobileMenuToggle.querySelector('i');
      if (icon) {
        icon.style.transform = 'rotate(90deg)';
        setTimeout(() => {
          icon.classList.remove('ti-x');
          icon.classList.add('ti-menu');
          icon.style.transform = 'rotate(0deg)';
        }, 150);
      }
    }
  });
}

// Magnetic effect for nav links - ReactBits Style
document.querySelectorAll('.nav-links > a:not(.btn-primary):not(.btn-secondary)').forEach(link => {
  link.addEventListener('mousemove', (e) => {
    const rect = link.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    // Magnetic attraction effect
    const moveX = x * 0.15;
    const moveY = y * 0.15;
    
    link.style.transform = `translate(${moveX}px, ${moveY}px) translateY(-1px)`;
  });
  
  link.addEventListener('mouseleave', () => {
    link.style.transform = 'translate(0, 0)';
  });
});

// Smooth scroll for anchor links - ReactBits Style
document.querySelectorAll('a[href^="#"]').forEach((anchor, index) => {
  // Animate nav links on load
  if (anchor.closest('.nav-links')) {
    anchor.style.opacity = '0';
    anchor.style.transform = 'translateY(-10px)';
    anchor.style.transition = `opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.05}s, 
                               transform 0.4s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.05}s`;
    
    setTimeout(() => {
      anchor.style.opacity = '1';
      anchor.style.transform = 'translateY(0)';
    }, 100);
  }
  
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      
      // Close mobile menu if open
      if (navLinks && navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
        const icon = mobileMenuToggle.querySelector('i');
        if (icon) {
          icon.style.transform = 'rotate(90deg)';
          setTimeout(() => {
            icon.classList.remove('ti-x');
            icon.classList.add('ti-menu');
            icon.style.transform = 'rotate(0deg)';
          }, 150);
        }
      }
    }
  });
});

// Add scroll effect to navbar - ReactBits Desconstruído
// Navbar desaparece ao sair do hero e reaparece ao voltar
let ticking = false;
const navbar = document.querySelector('.navbar');
const heroSection = document.querySelector('.hero-wrapper');

function updateNavbar() {
  if (!navbar || !heroSection) return;
  
  const currentScroll = window.pageYOffset || window.scrollY || document.documentElement.scrollTop;
  
  // Usa getBoundingClientRect() para cálculo mais preciso baseado na viewport
  const heroRect = heroSection.getBoundingClientRect();
  const heroBottom = heroRect.bottom;
  
  // Se a parte inferior do hero ainda está visível na tela (heroBottom > 0), mostra navbar
  // Quando heroBottom <= 0, significa que o hero saiu completamente da viewport
  if (heroBottom > 0) {
    // Ainda está vendo o hero: mostra navbar
    navbar.classList.remove('hidden');
    // Adiciona classe 'scrolled' para efeito mais suave quando rolar um pouco
    if (currentScroll > 100) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  } else {
    // Hero saiu completamente da viewport: esconde navbar
    navbar.classList.add('hidden');
  }
  
  ticking = false;
}

// Executa na inicialização
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', updateNavbar);
} else {
  updateNavbar();
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(updateNavbar);
    ticking = true;
  }
}, { passive: true });

// Recalcula quando a janela é redimensionada (hero pode mudar de altura)
window.addEventListener('resize', () => {
  if (!ticking) {
    window.requestAnimationFrame(updateNavbar);
    ticking = true;
  }
}, { passive: true });

// Animate elements on scroll - ReactBits Style
const observerOptions = {
  threshold: 0.15,
  rootMargin: '0px 0px -80px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0) scale(1)';
        entry.target.classList.add('animate-in');
      }, index * 100);
    }
  });
}, observerOptions);

// Observe all animated elements
document.querySelectorAll('.feature-card, .badge-card, .step-card, .stat-item, .benefit-item, .faq-item, .cta-content').forEach((element, index) => {
  element.style.opacity = '0';
  element.style.transform = 'translateY(30px) scale(0.95)';
  element.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
  observer.observe(element);
});

// Typing Effect for Code Block
document.addEventListener('DOMContentLoaded', () => {
  const codeContent = document.getElementById('codeContent');
  
  if (codeContent) {
    // Define the code structure
    const codeStructure = [
      {
        type: 'keyword',
        text: 'const'
      },
      {
        type: 'variable',
        text: ' dev'
      },
      {
        type: 'text',
        text: ' = '
      },
      {
        type: 'string',
        text: "'você'"
      },
      {
        type: 'text',
        text: ';'
      },
      {
        type: 'break',
        text: ''
      },
      {
        type: 'keyword',
        text: 'const'
      },
      {
        type: 'variable',
        text: ' projeto'
      },
      {
        type: 'text',
        text: ' = '
      },
      {
        type: 'function',
        text: 'encontrarProjeto'
      },
      {
        type: 'text',
        text: '();'
      },
      {
        type: 'break',
        text: ''
      },
      {
        type: 'keyword',
        text: 'const'
      },
      {
        type: 'variable',
        text: ' badge'
      },
      {
        type: 'text',
        text: ' = '
      },
      {
        type: 'function',
        text: 'ganharBadge'
      },
      {
        type: 'text',
        text: '('
      },
      {
        type: 'variable',
        text: 'projeto'
      },
      {
        type: 'text',
        text: ');'
      }
    ];
    
    // Clear initial content but keep cursor
    const cursor = codeContent.querySelector('.typing-cursor');
    codeContent.innerHTML = '';
    codeContent.appendChild(cursor);
    
    let index = 0;
    let charIndex = 0;
    let currentElement = null;
    
    function typeCode() {
      if (index >= codeStructure.length) {
        // All done, cursor keeps blinking
        return;
      }
      
      const segment = codeStructure[index];
      
      if (segment.type === 'break') {
        // Add line break
        const br = document.createElement('br');
        codeContent.insertBefore(br, cursor);
        index++;
        setTimeout(typeCode, 400); // Pause before next line
        return;
      }
      
      // Create element if needed
      if (!currentElement || currentElement.className !== `code-${segment.type}`) {
        if (currentElement && currentElement.textContent === '') {
          currentElement.remove();
        }
        currentElement = document.createElement('span');
        if (segment.type !== 'text') {
          currentElement.className = `code-${segment.type}`;
        }
        codeContent.insertBefore(currentElement, cursor);
      }
      
      // Type character
      if (charIndex < segment.text.length) {
        currentElement.textContent += segment.text[charIndex];
        charIndex++;
        setTimeout(typeCode, 40); // Typing speed
      } else {
        // Segment complete
        charIndex = 0;
        index++;
        currentElement = null;
        setTimeout(typeCode, 100); // Small pause between segments
      }
    }
    
    // Start typing after a short delay
    setTimeout(typeCode, 1000);
  }
});

// Mouse Interaction with Background - Distortion Effect (like pushing fabric)
document.addEventListener('DOMContentLoaded', () => {
  const mouseInteraction = document.querySelector('.mouse-interaction');
  const body = document.body;
  
  if (mouseInteraction && body) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let currentX = 0;
    let currentY = 0;
    
    // Create style element for dynamic updates
    let styleElement = document.getElementById('mouse-interaction-style');
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = 'mouse-interaction-style';
      document.head.appendChild(styleElement);
    }
    
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });
    
    // Smooth animation loop
    function animate() {
      // Calculate center of screen
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      
      // Calculate distance from center (normalized)
      const deltaX = (mouseX - centerX) / centerX;
      const deltaY = (mouseY - centerY) / centerY;
      
      // Distortion amount - like pushing fabric away from center
      const distortionAmount = 25;
      const targetX = deltaX * distortionAmount;
      const targetY = deltaY * distortionAmount;
      
      // Smooth interpolation
      currentX += (targetX - currentX) * 0.15;
      currentY += (targetY - currentY) * 0.15;
      
      // Update body background gradients position (distortion effect)
      // Gradients move opposite to mouse direction (like fabric being pushed)
      body.style.backgroundPosition = 
        `${20 - currentX * 0.3}% ${50 - currentY * 0.3}%, ${80 + currentX * 0.3}% ${80 + currentY * 0.3}%, 0 0`;
      
      // Update texture patterns with distortion (different speeds for depth)
      styleElement.textContent = `
        body::before {
          transform: translate(${-currentX * 0.8}px, ${-currentY * 0.8}px);
        }
        body::after {
          transform: translate(${currentX * 0.5}px, ${currentY * 0.5}px);
        }
      `;
      
      requestAnimationFrame(animate);
    }
    
    animate();
  }
});

// Features Toggle - Ver Mais/Ver Menos
document.addEventListener('DOMContentLoaded', () => {
  const showFeaturesBtn = document.getElementById('showFeaturesBtn');
  const hideFeaturesBtn = document.getElementById('hideFeaturesBtn');
  const featuresGrid = document.getElementById('featuresGrid');
  const hideFeaturesWrapper = document.getElementById('hideFeaturesWrapper');
  
  if (showFeaturesBtn && featuresGrid && hideFeaturesBtn && hideFeaturesWrapper) {
    const featuresSection = document.querySelector('.features');
    
    // Ver Mais
    showFeaturesBtn.addEventListener('click', () => {
      showFeaturesBtn.classList.add('active');
      
      setTimeout(() => {
        featuresGrid.classList.add('show');
        if (featuresSection) featuresSection.classList.add('has-content');
        showFeaturesBtn.style.display = 'none';
        hideFeaturesWrapper.style.display = 'flex';
        setTimeout(() => {
          hideFeaturesWrapper.style.opacity = '1';
          hideFeaturesWrapper.style.transform = 'translateY(0)';
        }, 100);
      }, 300);
    });
    
    // Ver Menos
    hideFeaturesBtn.addEventListener('click', () => {
      hideFeaturesWrapper.style.opacity = '0';
      hideFeaturesWrapper.style.transform = 'translateY(-10px)';
      
      setTimeout(() => {
        featuresGrid.classList.remove('show');
        if (featuresSection) featuresSection.classList.remove('has-content');
        hideFeaturesWrapper.style.display = 'none';
        
        setTimeout(() => {
          showFeaturesBtn.classList.remove('active');
          showFeaturesBtn.style.display = 'flex';
          showFeaturesBtn.style.opacity = '1';
          showFeaturesBtn.style.transform = 'scale(1)';
        }, 400);
      }, 200);
    });
  }
  
  // Badges Toggle - Ver Mais/Ver Menos
  const showBadgesBtn = document.getElementById('showBadgesBtn');
  const hideBadgesBtn = document.getElementById('hideBadgesBtn');
  const badgesGrid = document.getElementById('badgesGrid');
  const hideBadgesWrapper = document.getElementById('hideBadgesWrapper');
  
  if (showBadgesBtn && badgesGrid && hideBadgesBtn && hideBadgesWrapper) {
    const badgesSection = document.querySelector('.badges-section');
    
    // Ver Mais
    showBadgesBtn.addEventListener('click', () => {
      showBadgesBtn.classList.add('active');
      
      setTimeout(() => {
        badgesGrid.classList.add('show');
        if (badgesSection) badgesSection.classList.add('has-content');
        showBadgesBtn.style.display = 'none';
        hideBadgesWrapper.style.display = 'flex';
        setTimeout(() => {
          hideBadgesWrapper.style.opacity = '1';
          hideBadgesWrapper.style.transform = 'translateY(0)';
        }, 100);
      }, 300);
    });
    
    // Ver Menos
    hideBadgesBtn.addEventListener('click', () => {
      hideBadgesWrapper.style.opacity = '0';
      hideBadgesWrapper.style.transform = 'translateY(-10px)';
      
      setTimeout(() => {
        badgesGrid.classList.remove('show');
        if (badgesSection) badgesSection.classList.remove('has-content');
        hideBadgesWrapper.style.display = 'none';
        
        setTimeout(() => {
          showBadgesBtn.classList.remove('active');
          showBadgesBtn.style.display = 'flex';
          showBadgesBtn.style.opacity = '1';
          showBadgesBtn.style.transform = 'scale(1)';
        }, 400);
      }, 200);
    });
  }
});

// Animate Numbers - Count Up Animation
function animateNumber(element, target, duration = 2000) {
  const prefix = element.dataset.prefix || '';
  const suffix = element.dataset.suffix || '';
  const isDecimal = target % 1 !== 0;
  const start = 0;
  const steps = duration / 16; // 60fps
  const increment = target / steps;
  let current = start;
  let step = 0;
  
  // Add animating class for visual effect
  element.classList.add('animating');
  
  const timer = setInterval(() => {
    step++;
    current += increment;
    
    if (current >= target || step >= steps) {
      current = target;
      clearInterval(timer);
      // Remove animating class after animation completes
      setTimeout(() => {
        element.classList.remove('animating');
      }, 500);
    }
    
    // Format number based on type
    if (isDecimal) {
      element.textContent = `${prefix}${current.toFixed(1)}${suffix}`;
    } else {
      element.textContent = `${prefix}${Math.floor(current)}${suffix}`;
    }
  }, 16);
}

// Observe problem section for number animation
document.addEventListener('DOMContentLoaded', () => {
  const problemSection = document.getElementById('problem');
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  
  if (problemSection && statNumbers.length > 0) {
    let hasAnimated = false;
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !hasAnimated) {
          hasAnimated = true;
          
          statNumbers.forEach((statNumber, index) => {
            const target = parseFloat(statNumber.dataset.target);
            
            setTimeout(() => {
              animateNumber(statNumber, target, 2000);
            }, index * 200); // Stagger animation
          });
        }
      });
    }, {
      threshold: 0.3,
      rootMargin: '0px'
    });
    
    observer.observe(problemSection);
  }
});