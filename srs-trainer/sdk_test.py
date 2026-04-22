from openapi_client.api.default_api import DefaultApi
from openapi_client import ApiClient, Configuration

config = Configuration(host="http://localhost:8000")
client = ApiClient(configuration=config)
api = DefaultApi(client)

# Add word
word = api.create_word_words_post({
    "word": "SDKTest",
    "definition": "Testing SDK",
    "language": "English"
})

print("Created:", word)

# Get due words (FIXED)
due = api.get_due_words_due_get()
print("Due:", due)