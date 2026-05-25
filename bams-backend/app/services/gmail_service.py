import requests
from concurrent.futures import ThreadPoolExecutor
from email.utils import parsedate_to_datetime
from ..models.user import User
from .credentials import build_credentials, get_token_scopes_from_tokeninfo

GMAIL_READ_SCOPE = "https://www.googleapis.com/auth/gmail.readonly"
GMAIL_MESSAGES_URL = "https://www.googleapis.com/gmail/v1/users/me/messages"
GMAIL_MESSAGE_DETAIL_URL = "https://www.googleapis.com/gmail/v1/users/me/messages/{message_id}"


def _extract_domain(from_header: str) -> str:
    """Extract the sender domain from a Gmail From header."""
    if not from_header:
        return ""
    if "@" not in from_header:
        return ""
    address = from_header.split("@")[-1].strip().lower()
    if ">" in address:
        address = address.split(">")[0].strip()
    return address


def _format_email_date(date_header: str) -> str:
    """Return the Gmail date header without timezone details."""
    if not date_header:
        return ""

    try:
        parsed_date = parsedate_to_datetime(date_header)
        return parsed_date.strftime("%a, %d %b %Y %H:%M:%S")
    except (TypeError, ValueError, IndexError, AttributeError):
        date_parts = date_header.split()
        if len(date_parts) >= 5:
            return " ".join(date_parts[:5])
        return date_header


def verify_gmail_access(user: User, db=None) -> dict:
    """Verify if the user's access token has Gmail read permissions and return the scopes and access status."""
    creds = build_credentials(user)
    active_token = creds.token
    if not active_token:
        return {"gmail_read_access": False, "scopes": []}

    scopes = get_token_scopes_from_tokeninfo(active_token)
    has_access = GMAIL_READ_SCOPE in scopes
    return {"gmail_read_access": has_access, "scopes": scopes}


def fetch_user_emails(user: User, max_results: int = 10) -> dict:
    """Fetch the user's most recent Gmail emails from github.com in parallel."""
    creds = build_credentials(user)
    active_token = creds.token
    if not active_token:
        return {"emails": [], "message": "No access token available."}

    headers = {"Authorization": f"Bearer {active_token}"}
    # Optimization 1: Use Gmail's index server search query to fetch ONLY github emails directly.
    # This prevents requesting details for non-github emails.
    params = {"maxResults": max_results, "q": "from:github.com"}

    response = requests.get(GMAIL_MESSAGES_URL, headers=headers, params=params)
    if response.status_code != 200:
        return {"emails": [], "message": "Failed to fetch email list from Gmail."}

    messages = response.json().get("messages", [])
    if not messages:
        return {"emails": [], "message": "No GitHub emails found in this account."}

    # Optimization 2: Use a ThreadPoolExecutor to fetch message details concurrently.
    # This replaces the slow N+1 sequential loops with a concurrent batch fetch.
    def fetch_detail(msg):
        message_id = msg.get("id")
        if not message_id:
            return None
        try:
            detail_response = requests.get(
                GMAIL_MESSAGE_DETAIL_URL.format(message_id=message_id),
                headers=headers,
                params={"format": "metadata", "metadataHeaders": ["From", "Subject", "Date"]},
                timeout=5,
            )
            if detail_response.status_code == 200:
                return detail_response.json()
        except Exception as e:
            print(f"Error fetching message detail for {message_id}: {e}")
        return None

    with ThreadPoolExecutor(max_workers=10) as executor:
        details = list(executor.map(fetch_detail, messages))

    parsed_emails = []
    for detail in details:
        if not detail:
            continue

        headers_list = detail.get("payload", {}).get("headers", [])
        headers_dict = {item.get("name"): item.get("value") for item in headers_list}

        sender = headers_dict.get("From", "")
        sender_domain = _extract_domain(sender)
        # Extra safety check, though Gmail search query 'q' has filtered this already
        if sender_domain != "github.com":
            continue

        parsed_emails.append({
            "id": detail.get("id"),
            "threadId": detail.get("threadId"),
            "from": sender,
            "subject": headers_dict.get("Subject", "(No Subject)"),
            "date": _format_email_date(headers_dict.get("Date", "")),
            "snippet": detail.get("snippet", ""),
        })

    return {"emails": parsed_emails}
