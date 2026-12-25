"""Constants."""
DOMAIN = "fatura"
STORAGE_KEY = f"{DOMAIN}.bills"  # fixed: re-adding the integration finds the bills again
STORAGE_VERSION = 1
PANEL_PATH = "fatura"
PLATFORMS = ["sensor"]
SIGNAL_UPDATED = f"{DOMAIN}_updated"
NAME = "Fatura Takibi"
