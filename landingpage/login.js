let isLogin = true;
let currentSignupStep = 1;
const totalSignupSteps = 3;

function toggleFolder(folderId) {
  const content = document.getElementById(`${folderId}Content`);
  const arrow = document.getElementById(`${folderId}Arrow`);

  if (content.style.display === 'none') {
    content.style.display = 'block';
    arrow.style.transform = 'rotate(0deg)';
  } else {
    content.style.display = 'none';
    arrow.style.transform = 'rotate(-90deg)';
  }
}

function toggleNavigation() {
  if (isLogin) {
    switchToSignup();
  } else {
    switchToLogin();
  }
}

function switchToLogin() {
  isLogin = true;
  currentSignupStep = 1;

  // Update editor tabs
  document.getElementById('editorLoginTab').classList.add('active');
  document.getElementById('editorSignupTab').classList.remove('active');

  // Update Sidebar items
  document.getElementById('sidebarLoginItem')?.classList.add('active');
  document.getElementById('sidebarSignupItem')?.classList.remove('active');

  // Update breadcrumbs
  document.getElementById('breadcrumbFileName').textContent = 'login.tsx';

  // Update Branding Text
  document.getElementById('welcomeTitle').textContent = 'Bem-vindo de volta!';
  document.getElementById('welcomeSubtitle').textContent = 'Entre para continuar sua jornada na DevSwap';

  // Show/hide forms
  document.getElementById('loginForm').style.display = 'flex';
  document.getElementById('signupForm').style.display = 'none';

  // Reset signup form
  resetSignupForm();

  // Update prompt
  document.getElementById('signupPrompt').innerHTML =
    'Não tem uma conta? <button type="button" class="link-button" onclick="switchToSignup()">Cadastre-se</button>';

  // Clear login form
  document.getElementById('loginForm').reset();
}

function switchToSignup() {
  isLogin = false;
  currentSignupStep = 1;

  // Update editor tabs
  document.getElementById('editorLoginTab').classList.remove('active');
  document.getElementById('editorSignupTab').classList.add('active');

  // Update Sidebar items
  document.getElementById('sidebarLoginItem')?.classList.remove('active');
  document.getElementById('sidebarSignupItem')?.classList.add('active');

  // Update breadcrumbs
  document.getElementById('breadcrumbFileName').textContent = 'signup.tsx';

  // Update Branding Text
  document.getElementById('welcomeTitle').textContent = 'Crie sua conta';
  document.getElementById('welcomeSubtitle').textContent = 'Junte-se à maior comunidade de desenvolvedores';

  // Show/hide forms
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('signupForm').style.display = 'flex';

  // Show first step
  showSignupStep(1);

  // Update prompt
  document.getElementById('signupPrompt').innerHTML =
    'Já tem uma conta? <button type="button" class="link-button" onclick="switchToLogin()">Entrar</button>';

  // Clear login form
  document.getElementById('loginForm').reset();
}

function showSignupStep(step) {
  // Hide all steps
  for (let i = 1; i <= totalSignupSteps; i++) {
    document.getElementById(`signupStep${i}`).style.display = 'none';
    document.getElementById(`stepIndicator${i}`).classList.remove('active');
  }

  // Show current step
  document.getElementById(`signupStep${step}`).style.display = 'flex';
  document.getElementById(`stepIndicator${step}`).classList.add('active');

  // Update progress bar
  const progressWidth = ((step - 1) / (totalSignupSteps - 1)) * 100;
  document.getElementById('progressBarFill').style.width = `${progressWidth}%`;

  currentSignupStep = step;
}

function nextSignupStep() {
  // Validate current step
  if (!validateCurrentStep()) {
    return;
  }

  if (currentSignupStep < totalSignupSteps) {
    showSignupStep(currentSignupStep + 1);
  }
}

function prevSignupStep() {
  if (currentSignupStep > 1) {
    showSignupStep(currentSignupStep - 1);
  }
}

function validateCurrentStep() {
  switch (currentSignupStep) {
    case 1:
      const name = document.getElementById('signupName').value.trim();
      if (!name) {
        alert('Por favor, preencha seu nome completo.');
        return false;
      }
      return true;

    case 2:
      const email = document.getElementById('signupEmail').value.trim();
      if (!email) {
        alert('Por favor, preencha seu e-mail.');
        return false;
      }
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert('Por favor, insira um e-mail válido.');
        return false;
      }
      return true;

    case 3:
      const password = document.getElementById('signupPassword').value;
      const confirmPassword = document.getElementById('signupConfirmPassword').value;

      if (!password || !confirmPassword) {
        alert('Por favor, preencha ambos os campos de senha.');
        return false;
      }

      if (password.length < 6) {
        alert('A senha deve ter pelo menos 6 caracteres.');
        return false;
      }

      if (password !== confirmPassword) {
        alert('As senhas não coincidem.');
        return false;
      }
      return true;

    default:
      return true;
  }
}

function resetSignupForm() {
  document.getElementById('signupForm').reset();
  showSignupStep(1);
}

function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const data = Object.fromEntries(formData);

  console.log('Login:', data);
  
  // Enviar requisição para o backend do DevSwap
  fetch('http://localhost:5000/api/users/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('Credenciais inválidas');
    }
    return response.json();
  })
  .then(user => {
    console.log('Login successful:', user);
    // Armazenar token/session (simplificado)
    localStorage.setItem('devswap_user', JSON.stringify(user));
    
    // Redirecionar para o DevSwap
    window.location.href = '../devswap/client/index.html';
  })
  .catch(error => {
    console.error('Login error:', error);
    alert('Erro ao fazer login: ' + error.message);
  });
}

function handleSignupSubmit(event) {
  event.preventDefault();

  // Validate last step
  if (!validateCurrentStep()) {
    return;
  }

  const formData = new FormData(event.target);
  const data = Object.fromEntries(formData);

  console.log('Cadastro:', data);
  
  // Enviar requisição para o backend do DevSwap
  fetch('http://localhost:5000/api/users/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('Erro ao cadastrar usuário');
    }
    return response.json();
  })
  .then(user => {
    console.log('Cadastro successful:', user);
    // Armazenar token/session (simplificado)
    localStorage.setItem('devswap_user', JSON.stringify(user));
    
    // Redirecionar para o DevSwap
    window.location.href = '../devswap/client/index.html';
  })
  .catch(error => {
    console.error('Cadastro error:', error);
    alert('Erro ao fazer cadastro: ' + error.message);
  });
}
