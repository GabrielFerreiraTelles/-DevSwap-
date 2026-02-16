<?php
/**
 * Arquivo de Configuração do PHPMailer
 * 
 * INSTRUÇÕES:
 * 1. Copie este arquivo para config.php
 * 2. Preencha as informações abaixo com suas credenciais reais
 * 3. NUNCA faça commit do arquivo config.php no Git (adicione ao .gitignore)
 */

return [
    // Configurações SMTP
    'smtp' => [
        'host' => 'smtp.gmail.com', // Servidor SMTP (Gmail, Outlook, etc)
        'port' => 587, // Porta SMTP (587 para TLS, 465 para SSL)
        'secure' => 'tls', // 'tls' ou 'ssl'
        'auth' => true, // Requer autenticação
        'username' => 'seu-email@gmail.com', // Seu email
        'password' => 'sua-senha-app', // Senha de app (não use senha normal do Gmail)
    ],
    
    // Email do remetente
    'from' => [
        'email' => 'contato@devswap.com.br',
        'name' => 'DevSwap - Contato'
    ],
    
    // Email de destino (onde receber as mensagens)
    'to' => [
        'email' => 'contato@devswap.com.br',
        'name' => 'Equipe DevSwap'
    ],
    
    // Configurações adicionais
    'charset' => 'UTF-8',
    'encoding' => 'base64',
];

/**
 * CONFIGURAÇÃO PARA GMAIL:
 * 
 * 1. Ative a verificação em duas etapas na sua conta Google
 * 2. Gere uma "Senha de app" em: https://myaccount.google.com/apppasswords
 * 3. Use essa senha de app no campo 'password' acima
 * 4. Host: smtp.gmail.com
 * 5. Port: 587
 * 6. Secure: tls
 * 
 * CONFIGURAÇÃO PARA OUTLOOK/HOTMAIL:
 * 
 * 1. Host: smtp-mail.outlook.com
 * 2. Port: 587
 * 3. Secure: tls
 * 4. Use sua senha normal do Outlook
 * 
 * CONFIGURAÇÃO PARA SERVIDOR PRÓPRIO:
 * 
 * Consulte as configurações do seu provedor de email
 */
