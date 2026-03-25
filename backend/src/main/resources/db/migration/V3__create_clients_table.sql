CREATE TABLE clients (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name       VARCHAR(255) NOT NULL,
    phone      VARCHAR(20),
    email      VARCHAR(255),
    notes      TEXT,
    created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_clients_name  ON clients (name);
CREATE INDEX idx_clients_phone ON clients (phone);
CREATE INDEX idx_clients_email ON clients (email);
