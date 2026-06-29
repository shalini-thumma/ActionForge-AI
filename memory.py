import os
import json
from datetime import timedelta

try:
    from momento import CacheClient, Configurations, CredentialProvider
    from momento.responses import CacheGet, CacheSet, CreateCache
    MOMENTO_AVAILABLE = True
except ImportError:
    MOMENTO_AVAILABLE = False

class MeetingMemory:
    def __init__(self, session_id="default_user_session"):
        self.session_id = session_id
        self.cache_name = "actionforge-memory-cache"
        self.use_momento = False
        self.local_history = []
        
        api_key = os.getenv("MOMENTO_API_KEY")
        
        if MOMENTO_AVAILABLE and api_key:
            try:
                # Initialize Momento Serverless Cache
                self.client = CacheClient(
                    configuration=Configurations.Laptop.v1(),
                    credential_provider=CredentialProvider.from_environment_variable("MOMENTO_API_KEY"),
                    default_ttl=timedelta(days=7) # Persist for 7 days
                )
                # Ensure the cache bucket exists in the cloud
                self.client.create_cache(self.cache_name)
                self.use_momento = True
                print("✅ [Momento] Distributed Cache Connected!")
            except Exception as e:
                print(f"⚠️ [Momento] Failed to connect, falling back to local memory: {e}")
        else:
            print("⚠️ [Momento] MOMENTO_API_KEY not found in environment. Using python local memory.")

    @property
    def history(self):
        """ Dynamically fetches history from Momento or local list """
        if self.use_momento:
            response = self.client.get(self.cache_name, self.session_id)
            if isinstance(response, CacheGet.Hit):
                return json.loads(response.value_string)
            elif isinstance(response, CacheGet.Miss):
                return []
            else:
                return []
        return self.local_history

    @history.setter
    def history(self, val):
        """ Seamlessly overrides the list in Momento or local """
        if self.use_momento:
            self.client.set(self.cache_name, self.session_id, json.dumps(val))
        else:
            self.local_history = val

    def add(self, summary):
        current = self.history
        current.append(summary)
        self.history = current

    def get_context(self):
        return "\n".join(self.history[-2:])