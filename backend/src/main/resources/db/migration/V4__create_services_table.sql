CREATE TABLE services (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name             VARCHAR(255)   NOT NULL,
    description      TEXT,
    duration_minutes INTEGER        NOT NULL CHECK (duration_minutes > 0),
    price            NUMERIC(10,2)  NOT NULL CHECK (price >= 0),
    active           BOOLEAN        NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_services_active ON services (active);
