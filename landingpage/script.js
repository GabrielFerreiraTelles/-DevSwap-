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
document.querySelectorAll('.feature-card, .step-card, .stat-item, .benefit-item, .faq-item, .cta-content').forEach((element, index) => {
  element.style.opacity = '0';
  element.style.transform = 'translateY(30px) scale(0.95)';
  element.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
  observer.observe(element);
});

// Card Mouse Glow Effect
document.querySelectorAll('.feature-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mouse-x', `${x}%`);
    card.style.setProperty('--mouse-y', `${y}%`);
  });
});

// Colorful Coding Animation for Hero
document.addEventListener('DOMContentLoaded', () => {
  const codeContent = document.getElementById('codeContent');
  if (!codeContent) return;

  const codeStructure = [
    { type: 'keyword', text: 'if' },
    { type: 'text', text: ' (' },
    { type: 'variable', text: 'dev' },
    { type: 'text', text: '.' },
    { type: 'variable', text: 'agendaLotada' },
    { type: 'text', text: ') {' },
    { type: 'break', text: '' },
    { type: 'text', text: '  ' },
    { type: 'variable', text: 'DevSwap' },
    { type: 'text', text: '.' },
    { type: 'function', text: 'publicar' },
    { type: 'text', text: '(' },
    { type: 'variable', text: 'projeto' },
    { type: 'text', text: ');' },
    { type: 'break', text: '' },
    { type: 'text', text: '  ' },
    { type: 'variable', text: 'dev' },
    { type: 'text', text: '.' },
    { type: 'variable', text: 'lucro' },
    { type: 'text', text: ' += ' },
    { type: 'variable', text: 'projeto' },
    { type: 'text', text: '.' },
    { type: 'variable', text: 'comissao' },
    { type: 'text', text: ';' },
    { type: 'break', text: '' },
    { type: 'text', text: '  ' },
    { type: 'variable', text: 'dev' },
    { type: 'text', text: '.' },
    { type: 'variable', text: 'recusas' },
    { type: 'text', text: ' = ' },
    { type: 'number', text: '0' },
    { type: 'text', text: ';' },
    { type: 'break', text: '' },
    { type: 'text', text: '  ' },
    { type: 'function', text: 'console' },
    { type: 'text', text: '.' },
    { type: 'function', text: 'log' },
    { type: 'text', text: '(' },
    { type: 'string', text: '"Mais dinheiro no bolso, menos projetos recusados."' },
    { type: 'text', text: ');' },
    { type: 'break', text: '' },
    { type: 'text', text: '}' }
  ];

  const cursor = codeContent.querySelector('.typing-cursor') || document.createElement('span');
  if (!cursor.classList.contains('typing-cursor')) {
    cursor.className = 'typing-cursor';
    cursor.textContent = '|';
    codeContent.appendChild(cursor);
  }

  codeContent.innerHTML = '';
  codeContent.appendChild(cursor);

  let segmentIndex = 0;
  let charIndex = 0;
  let currentElement = null;

  function typeCode() {
    if (segmentIndex >= codeStructure.length) {
      setTimeout(() => {
        codeContent.innerHTML = '';
        codeContent.appendChild(cursor);
        segmentIndex = 0;
        charIndex = 0;
        currentElement = null;
        typeCode();
      }, 5000);
      return;
    }

    const segment = codeStructure[segmentIndex];

    if (segment.type === 'break') {
      const br = document.createElement('br');
      codeContent.insertBefore(br, cursor);
      segmentIndex++;
      charIndex = 0;
      currentElement = null;
      setTimeout(typeCode, 200);
      return;
    }

    if (!currentElement) {
      currentElement = document.createElement('span');
      if (segment.type !== 'text') {
        currentElement.className = `code-${segment.type}`;
      }
      codeContent.insertBefore(currentElement, cursor);
    }

    if (charIndex < segment.text.length) {
      currentElement.textContent += segment.text[charIndex];
      charIndex++;
      setTimeout(typeCode, 20 + Math.random() * 30);
    } else {
      segmentIndex++;
      charIndex = 0;
      currentElement = null;
      setTimeout(typeCode, 40);
    }
  }

  // Clear initial content before starting
  codeContent.innerHTML = '';
  codeContent.appendChild(cursor);
  setTimeout(typeCode, 1000);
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
      threshold: 0.3
    });

    observer.observe(problemSection);
  }
});

// Badge Data Dictionary
const badgeDetails = {
  'Iniciante': {
    icon: 'ti-seeding',
    category: 'Nível I',
    description: 'A porta de entrada na DevSwap. Esta badge mostra que você passou no teste técnico e está pronto para seu primeiro projeto.',
    requirements: ['Aprovação no Teste de Lógica/Algoritmos', 'Perfil completo com Stack definida']
  },
  'Promessa': {
    icon: 'ti-star',
    category: 'Nível II',
    description: 'Reconhecimento para desenvolvedores que mostram potencial e consistência nas primeiras entregas.',
    requirements: ['3 projetos entregues com sucesso', 'Média de avaliação acima de 4.0']
  },
  'Expert': {
    icon: 'ti-flame',
    category: 'Elite',
    description: 'Para quem domina sua stack e entrega código de alta complexidade com perfeição técnica.',
    requirements: ['10 projetos complexos finalizados', 'Mínimo de 3 tecnologias dominadas']
  },
  'Lobo Solitário': {
    icon: 'ti-crown',
    category: 'Especial',
    description: 'A badge mais cobiçada. Representa o desenvolvedor que resolve problemas críticos de ponta a ponta sem ajuda.',
    requirements: ['Resolver um projeto em estado de emergência/disputa', 'Entrega antecipada em 20% do prazo']
  },
  'Relâmpago': {
    icon: 'ti-bolt',
    category: 'Agilidade',
    description: 'Focada em velocidade. Premiada para quem entrega micro-projetos em tempo recorde.',
    requirements: ['5 projetos entregues em menos de 24h', 'Zero bugs reportados no QA']
  },
  'Mestre de Stack': {
    icon: 'ti-stack',
    category: 'Técnico',
    description: 'Dada àqueles que completaram projetos em todas as camadas de uma stack específica.',
    requirements: ['Projetos em Frontend, Backend e DB da mesma stack', 'Mentoria para iniciantes daquela stack']
  },
  'Mentor': {
    icon: 'ti-users',
    category: 'Comunidade',
    description: 'Para desenvolvedores que ajudam a crescer o ecossistema revisando e auxiliando outros devs.',
    requirements: ['5 revisões de código aprovadas', 'Resposta útil em 10 tópicos da comunidade']
  },
  'Perfeccionista': {
    icon: 'ti-award',
    category: 'Qualidade',
    description: 'Selo de qualidade máxima. Código limpo, documentado e testado.',
    requirements: ['100% de cobertura de testes em 3 projetos', 'Documentação elogiada em 3 projetos consecutivos']
  },
  'Foguete': {
    icon: 'ti-rocket',
    category: 'Nível III',
    description: 'Crescimento exponencial. Para devs que subiram de XP mais rápido que a média.',
    requirements: ['Dobrar a média de XP mensal', '5 avaliações 5 estrelas em sequência']
  },
  'Code Master': {
    icon: 'ti-code',
    category: 'Técnico',
    description: 'Domínio absoluto de ferramentas de desenvolvimento e padrões de projeto.',
    requirements: ['Implementar 3 padrões de projeto (Design Patterns)', 'Refatoração aprovada de projeto legado']
  },
  'Bug Hunter': {
    icon: 'ti-bug',
    category: 'Técnico',
    description: 'Especialista em encontrar e resolver problemas difíceis em projetos complexos.',
    requirements: ['Encontrar 5 bugs críticos em projetos abertos', 'Resolver 3 disputas técnicas']
  },
  'Git God': {
    icon: 'ti-brand-github',
    category: 'Ferramentas',
    description: 'Mestre no controle de versão e fluxos de trabalho colaborativos.',
    requirements: ['Zero conflitos em projetos complexos', 'Uso avançado de CI/CD e Actions']
  },
  'FullStack': { icon: 'ti-device-laptop', category: 'Técnico', description: 'Versatilidade total. Desenvolvedores que entregam tanto no front quanto no back.', requirements: ['3 projetos FullStack entregues', 'Domínio de framework moderno + DB'] },
  'DB Architect': { icon: 'ti-database', category: 'Técnico', description: 'Mestre dos dados. Especialista em modelagem e otimização de bancos de dados.', requirements: ['Desenhar esquema para sistema escalável', 'Otimização de query recorde'] },
  'Cloud Guru': { icon: 'ti-cloud', category: 'Infra', description: 'Especialista em computação em nuvem e arquiteturas distribuídas.', requirements: ['Deploy em múltiplas regiões', 'Setup de auto-scaling group'] },
  'Linux Wizard': { icon: 'ti-terminal-2', category: 'Sistemas', description: 'Mestre da linha de comando e administração de sistemas.', requirements: ['Script de automação complexo', 'Hardening de servidor'] },
  'JS Ninja': { icon: 'ti-brand-javascript', category: 'Linguagem', description: 'Domínio profundo do ecossistema JavaScript e suas nuances.', requirements: ['Projeto complexo em JS puro', 'Uso avançado de Promises/Async'] },
  'PyMagic': { icon: 'ti-brand-python', category: 'Linguagem', description: 'Especialista na linguagem Python, para automação ou ciência de dados.', requirements: ['Processamento de dados massivos', 'Criação de API robusta'] },
  'AI Specialist': { icon: 'ti-brain', category: 'Técnico', description: 'Desenvolvedor focado em integração de modelos de IA e machine learning.', requirements: ['Integração de LLMs em projetos', 'Treinamento de modelo customizado'] },
  'Segurança': { icon: 'ti-shield-check', category: 'Técnico', description: 'Focado em proteger aplicações contra vulnerabilidades e ataques.', requirements: ['Zero vulnerabilidades no Pentest', 'Implementação de Auth 2FA'] }
};

// Modal Logic
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('badge-modal');
  const badgeItems = document.querySelectorAll('.badge-item');
  const closeModalBtn = document.getElementById('closeModal');

  const modalIcon = document.getElementById('modalIcon');
  const modalTitle = document.getElementById('modalTitle');
  const modalCategory = document.getElementById('modalCategory');
  const modalDescription = document.getElementById('modalDescription');
  const modalRequirements = document.getElementById('modalRequirements');

  function openBadgeModal(badgeName) {
    const data = badgeDetails[badgeName] || {
      icon: 'ti-award',
      category: 'Badge DevSwap',
      description: `A badge "${badgeName}" é uma prova de suas habilidades e conquistas na DevSwap.`,
      requirements: ['Complete projetos relevantes', 'Mantenha sua reputação alta']
    };

    // Update Modal Content
    modalIcon.className = `ti ${data.icon}`;
    modalTitle.textContent = badgeName;
    modalCategory.textContent = data.category;
    modalDescription.textContent = data.description;

    // Update Requirements
    modalRequirements.innerHTML = '';
    data.requirements.forEach(req => {
      const li = document.createElement('li');
      li.textContent = req;
      modalRequirements.appendChild(li);
    });

    // Show Modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent scroll
  }

  function closeBadgeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = ''; // Restore scroll
  }

  // Event Listeners for Badge Items
  badgeItems.forEach(item => {
    item.addEventListener('click', () => {
      const badgeName = item.querySelector('span').textContent;
      openBadgeModal(badgeName);
    });
    // Add cursor pointer style
    item.style.cursor = 'pointer';
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeBadgeModal);
  }

  // Close on backdrop click
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeBadgeModal();
    });
  }

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
      closeBadgeModal();
    }
  });
});