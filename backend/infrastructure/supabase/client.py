from httpx import Client as HttpxClient
from supabase import create_client, Client
from supabase.lib.client_options import SyncClientOptions

from config import settings

_supabase: Client | None = None


def get_supabase() -> Client:
    global _supabase
    if _supabase is None:
        http_client = HttpxClient(http2=False)
        options = SyncClientOptions(httpx_client=http_client)
        _supabase = create_client(
            settings.supabase_url,
            settings.supabase_service_role_key,
            options=options,
        )
    return _supabase
