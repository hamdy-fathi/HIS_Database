from pydantic_settings import BaseSettings , SettingsConfigDict
from pathlib import Path






class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore") # extra="ignore"	If .env has a key that your Settings class doesn't define, skip it quietly instead of raising an error.
    app_name: str = "HIS API"
    db_connection_string: str 
    frontend_url: str = "http://localhost:3000"  # the only website allowed to call this API
    jwt_secret_key: str  
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int  
    refresh_token_expire_days: int  
    cookie_secure: bool = False
    upload_dir: Path = Path("uploads")
    max_upload_bytes: int = 5 * 1024 * 1024  # 5 MiB
    cors_origins: list[str] = ["http://localhost:5173"]



settings = Settings()







