<?php
// Configurações de segurança
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Verificar se é uma requisição POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
    exit;
}

// Incluir PHPMailer
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\SMTP;

require_once __DIR__ . '/PHPMailer-master/src/Exception.php';
require_once __DIR__ . '/PHPMailer-master/src/PHPMailer.php';
require_once __DIR__ . '/PHPMailer-master/src/SMTP.php';

// Carregar configurações
$config_file = __DIR__ . '/config.php';
if (file_exists($config_file)) {
    $config = require $config_file;
} else {
    // Configurações padrão (substitua pelas suas credenciais)
    $config = [
        'smtp' => [
            'host' => 'smtp.gmail.com',
            'port' => 587,
            'secure' => 'tls',
            'username' => 'seu-email@gmail.com', // CONFIGURE AQUI
            'password' => 'sua-senha-app', // CONFIGURE AQUI
        ],
        'from' => [
            'email' => 'contato@devswap.com.br',
            'name' => 'DevSwap - Contato'
        ],
        'to' => [
            'email' => 'contato@devswap.com.br',
            'name' => 'Equipe DevSwap'
        ]
    ];
}

// Configurações do email
$smtp_host = $config['smtp']['host'];
$smtp_port = $config['smtp']['port'];
$smtp_username = $config['smtp']['username'];
$smtp_password = $config['smtp']['password'];
$smtp_secure = $config['smtp']['secure'] ?? 'tls';
$smtp_from_email = $config['from']['email'];
$smtp_from_name = $config['from']['name'];
$email_destino = $config['to']['email'];

// Função para sanitizar dados
function sanitize($data) {
    return htmlspecialchars(strip_tags(trim($data)));
}

// Função para validar email
function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

// Coletar e validar dados do formulário
$nome = isset($_POST['name']) ? sanitize($_POST['name']) : '';
$email = isset($_POST['email']) ? sanitize($_POST['email']) : '';
$assunto = isset($_POST['subject']) ? sanitize($_POST['subject']) : '';
$mensagem = isset($_POST['message']) ? sanitize($_POST['message']) : '';

// Validações
$errors = [];

if (empty($nome)) {
    $errors[] = 'Nome é obrigatório';
}

if (empty($email)) {
    $errors[] = 'Email é obrigatório';
} elseif (!validateEmail($email)) {
    $errors[] = 'Email inválido';
}

if (empty($assunto)) {
    $errors[] = 'Assunto é obrigatório';
}

if (empty($mensagem)) {
    $errors[] = 'Mensagem é obrigatória';
} elseif (strlen($mensagem) > 1000) {
    $errors[] = 'Mensagem muito longa (máximo 1000 caracteres)';
}

// Se houver erros, retornar
if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => implode(', ', $errors)]);
    exit;
}

// Mapear assuntos
$assuntos_map = [
    'suporte' => 'Suporte Técnico',
    'duvida' => 'Dúvida sobre a Plataforma',
    'parceria' => 'Parcerias e Negócios',
    'privacidade' => 'Privacidade e Dados',
    'sugestao' => 'Sugestões e Feedback',
    'outro' => 'Outro'
];

$assunto_formatado = isset($assuntos_map[$assunto]) ? $assuntos_map[$assunto] : 'Contato - DevSwap';

// Criar instância do PHPMailer
$mail = new PHPMailer(true);

try {
    // Configurações do servidor SMTP
    $mail->isSMTP();
    $mail->Host = $smtp_host;
    $mail->SMTPAuth = true;
    $mail->Username = $smtp_username;
    $mail->Password = $smtp_password;
    $mail->SMTPSecure = $smtp_secure === 'ssl' ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = $smtp_port;
    $mail->CharSet = 'UTF-8';
    $mail->Encoding = 'base64';

    // Remetente
    $mail->setFrom($smtp_from_email, $smtp_from_name);
    
    // Destinatário
    $mail->addAddress($email_destino);
    
    // Responder para
    $mail->addReplyTo($email, $nome);

    // Conteúdo do email
    $mail->isHTML(true);
    $mail->Subject = "[DevSwap] {$assunto_formatado} - {$nome}";
    
    $mail->Body = "
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #38bdf8, #facc15); padding: 20px; border-radius: 8px 8px 0 0; }
            .header h1 { color: #fff; margin: 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
            .field { margin-bottom: 15px; }
            .field-label { font-weight: bold; color: #38bdf8; }
            .field-value { margin-top: 5px; }
            .message-box { background: #fff; padding: 15px; border-left: 4px solid #38bdf8; margin-top: 15px; }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <h1>Nova Mensagem de Contato - DevSwap</h1>
            </div>
            <div class='content'>
                <div class='field'>
                    <div class='field-label'>Nome:</div>
                    <div class='field-value'>{$nome}</div>
                </div>
                <div class='field'>
                    <div class='field-label'>Email:</div>
                    <div class='field-value'>{$email}</div>
                </div>
                <div class='field'>
                    <div class='field-label'>Assunto:</div>
                    <div class='field-value'>{$assunto_formatado}</div>
                </div>
                <div class='message-box'>
                    <div class='field-label'>Mensagem:</div>
                    <div class='field-value'>" . nl2br($mensagem) . "</div>
                </div>
            </div>
        </div>
    </body>
    </html>
    ";
    
    $mail->AltBody = "
Nova Mensagem de Contato - DevSwap

Nome: {$nome}
Email: {$email}
Assunto: {$assunto_formatado}

Mensagem:
{$mensagem}
    ";

    // Enviar email
    $mail->send();
    
    // Resposta de sucesso
    http_response_code(200);
    echo json_encode([
        'success' => true, 
        'message' => 'Mensagem enviada com sucesso! Retornaremos em breve.'
    ]);

} catch (Exception $e) {
    // Log do erro (em produção, use um sistema de logs adequado)
    error_log("Erro ao enviar email: " . $mail->ErrorInfo);
    
    // Resposta de erro
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'Erro ao enviar mensagem. Por favor, tente novamente mais tarde ou entre em contato diretamente por email.'
    ]);
}
?>
