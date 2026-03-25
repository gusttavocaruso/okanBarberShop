package com.barbershop.client.service;

import com.barbershop.client.dto.ClientRequest;
import com.barbershop.client.dto.ClientResponse;
import com.barbershop.client.dto.ClientSummary;
import com.barbershop.client.entity.Client;
import com.barbershop.client.mapper.ClientMapper;
import com.barbershop.client.repository.ClientRepository;
import com.barbershop.scheduling.repository.AppointmentRepository;
import com.barbershop.shared.exception.BusinessException;
import com.barbershop.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ClientService {

    private final ClientRepository clientRepository;
    private final AppointmentRepository appointmentRepository;
    private final ClientMapper clientMapper;

    @Transactional
    public ClientResponse createClient(ClientRequest request) {
        Client client = clientMapper.toEntity(request);
        Client saved = clientRepository.save(client);
        log.info("Cliente criado com id: {}", saved.getId());
        return clientMapper.toResponse(saved);
    }

    @Transactional
    public ClientResponse updateClient(UUID id, ClientRequest request) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", id));

        client.setName(request.getName());
        client.setPhone(request.getPhone());
        client.setEmail(request.getEmail());
        client.setNotes(request.getNotes());

        Client saved = clientRepository.save(client);
        log.info("Cliente atualizado com id: {}", saved.getId());
        return clientMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public ClientResponse getClientById(UUID id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", id));
        return clientMapper.toResponse(client);
    }

    @Transactional(readOnly = true)
    public Page<ClientResponse> getAllClients(Pageable pageable) {
        return clientRepository.findAll(pageable)
                .map(clientMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public List<ClientSummary> searchClients(String query) {
        List<Client> clients = clientRepository.findByNameContainingIgnoreCaseOrPhoneContaining(query, query);
        return clientMapper.toSummaryList(clients);
    }

    @Transactional
    public void deleteClient(UUID id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", id));

        List<?> appointments = appointmentRepository.findByClientId(id);
        if (!appointments.isEmpty()) {
            throw new BusinessException("Não é possível excluir cliente com agendamentos existentes");
        }

        clientRepository.delete(client);
        log.info("Cliente deletado com id: {}", id);
    }
}
