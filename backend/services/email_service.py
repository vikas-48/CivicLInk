import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from config import Config
from services.db import users_col, workers_col

# --- Recipient emails as specified for the demo ---
USER_RECIPIENT_EMAIL = "pranayraj904@gmail.com"
WORKER_RECIPIENT_EMAIL = "janardhanreddiboina@gmail.com"

def send_email(recipient_email, subject, body):
    """
    Sends an email using the configured Gmail account, based on your script.
    """
    sender_email = Config.MAIL_USERNAME
    password = Config.MAIL_PASSWORD

    if not sender_email or not password:
        print("❌ Email not sent: MAIL_USERNAME or MAIL_PASSWORD not configured in .env file.")
        return

    # Create the email message
    msg = MIMEMultipart()
    msg["From"] = f"CivicLink Notifications <{sender_email}>"
    msg["To"] = recipient_email
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "plain"))

    try:
        # Send via Gmail SMTP, just like in your example
        server = smtplib.SMTP(Config.MAIL_SERVER, Config.MAIL_PORT)
        server.starttls()
        server.login(sender_email, password)
        server.sendmail(sender_email, recipient_email, msg.as_string())
        server.quit()
        print(f"✅ Email sent successfully to {recipient_email}!")
    except Exception as e:
        print(f"❌ Error sending email to {recipient_email}: {e}")


def notify_user_of_new_report(issue_subcategory, issue_id):
    """Notifies the user that their report was received."""
    subject = f"Your CivicLink Report has been Received: {issue_subcategory}"
    body = f"""
    Hello,

    Thank you for your submission. Your report regarding "{issue_subcategory}" has been successfully created and is being processed.

    Issue ID: {issue_id}

    - The CivicLink Team
    """
    send_email(USER_RECIPIENT_EMAIL, subject, body)


def notify_worker_of_assignment(worker_id, issue_subcategory, issue_id):
    """Notifies the assigned worker of their new task."""
    subject = f"New Task Assignment: {issue_subcategory}"
    body = f"""
    Hello Worker,

    A new issue has been assigned to you: "{issue_subcategory}".

    Please log in to your Worker Dashboard to view the full details.

    Issue ID: {issue_id}

    - CivicLink Automated Dispatch
    """
    send_email(WORKER_RECIPIENT_EMAIL, subject, body)

def notify_user_of_status_update(issue_subcategory, new_status, issue_id):
    """Notifies the user of any status change made by a worker."""
    subject = f"Update on Your Report: Status changed to {new_status}"
    body = f"""
    Hello,

    This is an update regarding your reported issue: "{issue_subcategory}".

    The status has now been changed to: {new_status.upper()}

    Issue ID: {issue_id}

    - The CivicLink Team
    """
    send_email(USER_RECIPIENT_EMAIL, subject, body)