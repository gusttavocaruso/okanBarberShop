package com.barbershop.client.repository;

import com.barbershop.client.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ClientRepository extends JpaRepository<Client, UUID> {

    Optional<Client> findByPhone(String phone);

    Optional<Client> findByEmail(String email);

    List<Client> findByNameContainingIgnoreCaseOrPhoneContaining(String name, String phone);
}
