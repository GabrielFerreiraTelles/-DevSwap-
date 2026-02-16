// Mobile Menu Toggle
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const navLinks = document.querySelector('.nav-links');

if (mobileMenuToggle) {
  mobileMenuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    
    // Toggle icon between menu and X
    const icon = mobileMenuToggle.querySelector('i');
    if (navLinks.classList.contains('active')) {
      icon.classList.remove('ti-menu');
      icon.classList.add('ti-x');
    } else {
      icon.classList.remove('ti-x');
      icon.classList.add('ti-menu');
    }
  });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      
      // Close mobile menu if open
      if (navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
        const icon = mobileMenuToggle.querySelector('i');
        icon.classList.remove('ti-x');
        icon.classList.add('ti-menu');
      }
    }
  });
});

// Add scroll effect to navbar (opacity adjustment)
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
  const currentScroll = window.pageYOffset;
  
  // Ajusta a opacidade do navbar baseado no scroll
  if (currentScroll > 50) {
    navbar.style.backgroundColor = 'rgba(18, 26, 45, 0.85)';
    navbar.style.borderBottomColor = 'rgba(56, 189, 248, 0.2)';
  } else {
    navbar.style.backgroundColor = 'rgba(18, 26, 45, 0.7)';
    navbar.style.borderBottomColor = 'rgba(56, 189, 248, 0.15)';
  }
  
  lastScroll = currentScroll;
});

// Animate elements on scroll
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Observe feature cards and badge cards
document.querySelectorAll('.feature-card, .badge-card, .step').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(20px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(card);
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