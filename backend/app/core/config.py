from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """App settings. Each value can be overridden by an environment variable or the .env file.

    Example: APP_NAME="My HIS" in .env overrides `app_name`.
    """

    model_config = SettingsConfigDict(env_file=".env")

    app_name: str = "HIS API"
    frontend_url: str = "http://localhost:3000"  # the only website allowed to call this API


# Import this object everywhere you need a setting: `from app.core.config import settings`
settings = Settings()
