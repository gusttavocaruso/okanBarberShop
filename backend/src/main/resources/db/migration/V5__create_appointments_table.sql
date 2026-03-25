CREATE TABLE appointments (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    barber_id        UUID           NOT NULL,
    client_id        UUID           NOT NULL,
    service_id       UUID           NOT NULL,
    scheduled_at     TIMESTAMP      NOT NULL,
    duration_minutes INTEGER        NOT NULL CHECK (duration_minutes > 0),
    price            NUMERIC(10,2)  NOT NULL CHECK (price >= 0),
    status           VARCHAR(20)    NOT NULL DEFAULT 'SCHEDULED'
                     CHECK (status IN ('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW')),
    notes            TEXT,
    created_at       TIMESTAMP      NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMP,

    CONSTRAINT fk_appointments_barber  FOREIGN KEY (barber_id)  REFERENCES barbers  (id),
    CONSTRAINT fk_appointments_client  FOREIGN KEY (client_id)  REFERENCES clients  (id),
    CONSTRAINT fk_appointments_service FOREIGN KEY (service_id) REFERENCES services (id)
);

CREATE INDEX idx_appointments_barber_id    ON appointments (barber_id);
CREATE INDEX idx_appointments_client_id    ON appointments (client_id);
CREATE INDEX idx_appointments_scheduled_at ON appointments (scheduled_at);
CREATE INDEX idx_appointments_status       ON appointments (status);
CREATE INDEX idx_appointments_barber_date  ON appointments (barber_id, scheduled_at);
