"""
FinSight AI — Development Django Settings
"""

from .base import *

DEBUG = True
ALLOWED_HOSTS = ["*"]
CORS_ALLOW_ALL_ORIGINS = True

# Disable throttling in development mode
REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"] = {
    "anon": "1000/day",
    "user": "10000/day",
}
