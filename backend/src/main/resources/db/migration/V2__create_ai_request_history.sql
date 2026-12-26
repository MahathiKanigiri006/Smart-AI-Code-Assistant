CREATE TABLE ai_requests (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    request_type VARCHAR(32) NOT NULL,
    model_used VARCHAR(160) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX ix_ai_requests_user_created ON ai_requests (user_id, created_at DESC);

INSERT INTO ai_requests (id, user_id, request_type, model_used, created_at)
SELECT gen_random_uuid(), user_id, task_type, model_used, created_at
FROM analysis_history;

INSERT INTO ai_requests (id, user_id, request_type, model_used, created_at)
SELECT gen_random_uuid(), conversations.user_id, 'chat', COALESCE(conversation_messages.model_used, 'Unknown'),
       conversation_messages.created_at
FROM conversation_messages
JOIN conversations ON conversations.id = conversation_messages.conversation_id
WHERE conversation_messages.role = 'assistant';
