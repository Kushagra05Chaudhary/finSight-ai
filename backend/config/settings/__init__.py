"""
FinSight AI — Settings Module Initialization
Dynamically loads environment-specific settings.
"""

import os
from .base import *

env_name = os.environ.get("ENVIRONMENT", "development").lower()

if env_name == "production":
    from .production import *
else:
    from .development import *
