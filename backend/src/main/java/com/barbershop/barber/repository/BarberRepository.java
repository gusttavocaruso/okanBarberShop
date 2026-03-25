package com.barbershop.barber.repository;

import com.barbershop.barber.entity.Barber;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BarberRepository extends JpaRepository<Barber, UUID> {

    List<Barber> findByActiveTrue();

    boolean existsByUserId(UUID userId);

    Optional<Barber> findByUserId(UUID userId);
}
