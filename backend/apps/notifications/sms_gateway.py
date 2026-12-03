import os
import logging
import json
import urllib.request
import urllib.parse
from datetime import datetime

logger = logging.getLogger(__name__)

class BangladeshSMSGateway:
    """
    Dispatcher for Bangladeshi SMS Gateways (Greenweb, SSL Wireless, Teletalk, or Mock/Dev mode).
    Supports UTF-8 Bangla Unicode SMS messaging.
    """
    @classmethod
    def send_sms(cls, phone_number: str, message: str) -> dict:
        api_token = os.getenv('SMS_GATEWAY_API_TOKEN', '')
        sender_id = os.getenv('SMS_GATEWAY_SENDER_ID', '')

        # Standardize phone format (ensure +880 or 01XXXXXXXXX)
        clean_phone = phone_number.replace('-', '').replace(' ', '')
        if clean_phone.startswith('88'):
            clean_phone = clean_phone[2:]
        elif clean_phone.startswith('+88'):
            clean_phone = clean_phone[3:]

        if not api_token:
            # Simulated Sandbox / Dev Dispatch
            logger.info(f"[SMS SIMULATION] To: {clean_phone} | Body: {message}")
            return {
                'status': 'SENT',
                'gateway': 'MOCK_SANDBOX',
                'phone': clean_phone,
                'message': message,
                'timestamp': datetime.now().isoformat(),
                'response_code': 200,
                'response_body': 'SMS dispatched in simulated dev mode.'
            }

        try:
            # Greenweb BD / generic REST SMS Gateway format
            url = "http://api.greenweb.com.bd/api.php"
            data = urllib.parse.urlencode({
                'token': api_token,
                'to': clean_phone,
                'message': message
            }).encode('utf-8')

            req = urllib.request.Request(url, data=data)
            with urllib.request.urlopen(req, timeout=10) as response:
                resp_text = response.read().decode('utf-8')
                return {
                    'status': 'SENT',
                    'gateway': 'GREENWEB',
                    'phone': clean_phone,
                    'response_body': resp_text,
                    'timestamp': datetime.now().isoformat()
                }
        except Exception as e:
            logger.error(f"Failed to send SMS to {clean_phone}: {str(e)}", exc_info=True)
            return {
                'status': 'FAILED',
                'gateway': 'ERROR',
                'phone': clean_phone,
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }
