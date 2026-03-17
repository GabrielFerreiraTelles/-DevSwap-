import { 
  auth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup, 
  GithubAuthProvider 
} from './firebase-config.js';

let isLogin = true;
let currentSignupStep = 1;
const totalSignupSteps = 3;

// Export and expose functions to window since they are used in inline HTML onclicks 
// but we are now in a module because of the imports above.
window.toggleFolder = toggleFolder;
window.toggleNavigation = toggleNavigation;
window.switchToLogin = switchToLogin;
window.switchToSignup = switchToSignup;
window.nextSignupStep = nextSignupStep;
window.prevSignupStep = prevSignupStep;
window.handleSubmit = handleSubmit;
window.handleSignupSubmit = handleSignupSubmit;
window.loginWithGoogle = loginWithGoogle;
window.loginWithGithub = loginWithGithub;
window.showFileMessage = showFileMessage;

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

  document.getElementById('editorLoginTab').classList.add('active');
  document.getElementById('editorSignupTab').classList.remove('active');
  document.getElementById('sidebarLoginItem')?.classList.add('active');
  document.getElementById('sidebarSignupItem')?.classList.remove('active');
  document.getElementById('breadcrumbFileName').textContent = 'login.tsx';
  document.getElementById('welcomeTitle').textContent = 'Bem-vindo de volta!';
  document.getElementById('welcomeSubtitle').textContent = 'Entre para continuar sua jornada na DevSwap';
  document.getElementById('loginForm').style.display = 'flex';
  document.getElementById('signupForm').style.display = 'none';
  resetSignupForm();
  document.getElementById('signupPrompt').innerHTML =
    'Não tem uma conta? <button type="button" class="link-button" onclick="switchToSignup()">Cadastre-se</button>';
  document.getElementById('loginForm').reset();
}

function switchToSignup() {
  isLogin = false;
  currentSignupStep = 1;

  document.getElementById('editorLoginTab').classList.remove('active');
  document.getElementById('editorSignupTab').classList.add('active');
  document.getElementById('sidebarLoginItem')?.classList.remove('active');
  document.getElementById('sidebarSignupItem')?.classList.add('active');
  document.getElementById('breadcrumbFileName').textContent = 'signup.tsx';
  document.getElementById('welcomeTitle').textContent = 'Crie sua conta';
  document.getElementById('welcomeSubtitle').textContent = 'Junte-se à maior comunidade de desenvolvedores';
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('signupForm').style.display = 'flex';
  showSignupStep(1);
  document.getElementById('signupPrompt').innerHTML =
    'Já tem uma conta? <button type="button" class="link-button" onclick="switchToLogin()">Entrar</button>';
  document.getElementById('loginForm').reset();
}

function showSignupStep(step) {
  for (let i = 1; i <= totalSignupSteps; i++) {
    document.getElementById(`signupStep${i}`).style.display = 'none';
    document.getElementById(`stepIndicator${i}`).classList.remove('active');
  }

  document.getElementById(`signupStep${step}`).style.display = 'flex';
  document.getElementById(`stepIndicator${step}`).classList.add('active');
  const progressWidth = ((step - 1) / (totalSignupSteps - 1)) * 100;
  document.getElementById('progressBarFill').style.width = `${progressWidth}%`;
  currentSignupStep = step;
}

function nextSignupStep() {
  if (!validateCurrentStep()) return;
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

// 🔐 FIREBASE SYNC LOGIC
async function syncWithBackend(firebaseUser) {
  try {
    const idToken = await firebaseUser.getIdToken();
    
    const response = await fetch('http://localhost:5000/api/users/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${idToken}`
      }
    });

    if (!response.ok) {
      throw new Error('Falha ao sincronizar com o banco de dados MySQL');
    }

    const userData = await response.json();
    localStorage.setItem('devswap_user', JSON.stringify(userData));
    localStorage.setItem('firebase_token', idToken);
    
    // Sucesso! Redirecionar
    window.location.href = '../devswap/client/index.html';
  } catch (error) {
    console.error('Sync Error:', error);
    alert('Erro ao sincronizar perfil: ' + error.message);
  }
}

async function handleSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const { email, password } = Object.fromEntries(formData);

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    await syncWithBackend(userCredential.user);
  } catch (error) {
    console.error('Firebase Login Error:', error);
    alert('Erro no login: ' + error.message);
  }
}

async function handleSignupSubmit(event) {
  event.preventDefault();
  if (!validateCurrentStep()) return;

  const formData = new FormData(event.target);
  const { email, password, name } = Object.fromEntries(formData);

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    // Podemos anexar o nome ao perfil do Firebase se necessário, 
    // mas nosso sync já o cria no MySQL.
    await syncWithBackend(userCredential.user);
  } catch (error) {
    console.error('Firebase Signup Error:', error);
    alert('Erro no cadastro: ' + error.message);
  }
}

async function loginWithGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    await syncWithBackend(result.user);
  } catch (error) {
    alert('Erro Google: ' + error.message);
  }
}

async function loginWithGithub() {
  try {
    const provider = new GithubAuthProvider();
    const result = await signInWithPopup(auth, provider);
    await syncWithBackend(result.user);
  } catch (error) {
    alert('Erro GitHub: ' + error.message);
  }
}

function showFileMessage(message, type = 'info') {
  // Create a simple notification system
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 10000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    max-width: 300px;
  `;
  
  // Set background color based on type
  switch(type) {
    case 'success':
      notification.style.backgroundColor = '#10b981';
      break;
    case 'error':
      notification.style.backgroundColor = '#ef4444';
      break;
    case 'warning':
      notification.style.backgroundColor = '#f59e0b';
      break;
    default:
      notification.style.backgroundColor = '#3b82f6';
  }
  
  notification.textContent = message;
  document.body.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

