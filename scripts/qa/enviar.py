# Envia o relatório pelo Gmail. Endereços e senha de app vêm dos Secrets do GitHub,
# nunca do repositório (que é público).
import os
import smtplib
from email.message import EmailMessage
from pathlib import Path

pasta = Path(__file__).parent
usuario = os.environ.get('MAIL_USER')
senha = os.environ.get('MAIL_PASSWORD')
destino = os.environ.get('MAIL_TO')
if not (usuario and senha and destino):
    print('::warning::E-mail não enviado: faltam os secrets MAIL_USER, MAIL_PASSWORD e MAIL_TO.')
    raise SystemExit(0)

msg = EmailMessage()
msg['Subject'] = (pasta / 'assunto.txt').read_text(encoding='utf-8')
msg['From'] = usuario
msg['To'] = destino
msg.set_content((pasta / 'relatorio.txt').read_text(encoding='utf-8'))
with smtplib.SMTP_SSL('smtp.gmail.com', 465, timeout=60) as smtp:
    smtp.login(usuario, senha)
    smtp.send_message(msg)
print('Relatório enviado.')
