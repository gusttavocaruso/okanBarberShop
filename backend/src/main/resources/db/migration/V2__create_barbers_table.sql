CREATE TABLE barbers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID         NOT NULL UNIQUE,
    phone           VARCHAR(20),
    specialties     VARCHAR(500),
    commission_rate NUMERIC(5,2),
    active          BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP,

    CONSTRAINT fk_barbers_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_barbers_user_id ON barbers (user_id);
CREATE INDEX idx_barbers_active  ON barbers (active);
