# Configuração do Formulário de Contato - PHPMailer

## Instalação e Configuração

### 1. Configurar as Credenciais

1. Copie o arquivo `config-example.php` para `config.php`:
   ```bash
   cp config-example.php config.php
   ```

2. Edite o arquivo `config.php` e preencha com suas credenciais reais.

### 2. Configuração para Gmail

1. Ative a **verificação em duas etapas** na sua conta Google
2. Gere uma **Senha de app** em: https://myaccount.google.com/apppasswords
3. Use essa senha de app no campo `password` do `config.php`
4. **NÃO use sua senha normal do Gmail**

### 3. Configuração para Outlook/Hotmail

- Host: `smtp-mail.outlook.com`
- Port: `587`
- Secure: `tls`
- Use sua senha normal do Outlook

### 4. Segurança

⚠️ **IMPORTANTE**: 
- Adicione `config.php` ao `.gitignore` para não fazer commit das credenciais
- Nunca compartilhe suas credenciais
- Use senhas de app quando disponível

### 5. Teste

Após configurar, teste o formulário enviando uma mensagem de teste.

## Estrutura de Arquivos

```
legal/
├── contato.html          # Página do formulário
├── enviar-contato.php    # Script PHP que processa o formulário
├── config.php            # Configurações (NÃO fazer commit)
├── config-example.php    # Exemplo de configuração
└── PHPMailer-master/     # Biblioteca PHPMailer
```

## Funcionalidades

- ✅ Validação de campos
- ✅ Sanitização de dados
- ✅ Proteção contra spam básica
- ✅ Email HTML formatado
- ✅ Respostas JSON para AJAX
- ✅ Mensagens de erro e sucesso
- ✅ Suporte a múltiplos servidores SMTP

## Troubleshooting

### Erro: "SMTP connect() failed"
- Verifique se as credenciais estão corretas
- Verifique se a porta está correta (587 para TLS, 465 para SSL)
- Verifique se o firewall permite conexões SMTP

### Erro: "Authentication failed"
- Para Gmail: use senha de app, não senha normal
- Verifique se a verificação em duas etapas está ativada (Gmail)
- Verifique se o usuário e senha estão corretos

### Email não chega
- Verifique a pasta de spam
- Verifique se o email de destino está correto
- Verifique os logs do servidor PHP
