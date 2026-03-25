package com.barbershop.service.service;

import com.barbershop.service.dto.ServiceRequest;
import com.barbershop.service.dto.ServiceResponse;
import com.barbershop.service.dto.ServiceSummary;
import com.barbershop.service.entity.ServiceEntity;
import com.barbershop.service.mapper.ServiceMapper;
import com.barbershop.service.repository.ServiceRepository;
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
public class ServiceService {

    private final ServiceRepository serviceRepository;
    private final ServiceMapper serviceMapper;

    @Transactional
    public ServiceResponse createService(ServiceRequest request) {
        ServiceEntity entity = serviceMapper.toEntity(request);
        entity.setActive(true);

        ServiceEntity saved = serviceRepository.save(entity);
        log.info("Serviço criado com id: {}", saved.getId());
        return serviceMapper.toResponse(saved);
    }

    @Transactional
    public ServiceResponse updateService(UUID id, ServiceRequest request) {
        ServiceEntity entity = serviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Serviço", id));

        entity.setName(request.getName());
        entity.setDescription(request.getDescription());
        entity.setDurationMinutes(request.getDurationMinutes());
        entity.setPrice(request.getPrice());

        ServiceEntity saved = serviceRepository.save(entity);
        log.info("Serviço atualizado com id: {}", saved.getId());
        return serviceMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public ServiceResponse getServiceById(UUID id) {
        ServiceEntity entity = serviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Serviço", id));
        return serviceMapper.toResponse(entity);
    }

    @Transactional(readOnly = true)
    public Page<ServiceResponse> getAllServices(Pageable pageable) {
        return serviceRepository.findAll(pageable)
                .map(serviceMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public List<ServiceSummary> getActiveServices() {
        List<ServiceEntity> activeServices = serviceRepository.findByActiveTrue();
        return activeServices.stream()
                .map(serviceMapper::toSummary)
                .toList();
    }

    @Transactional
    public void deactivateService(UUID id) {
        ServiceEntity entity = serviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Serviço", id));
        entity.setActive(false);
        serviceRepository.save(entity);
        log.info("Serviço desativado com id: {}", id);
    }

    @Transactional
    public void activateService(UUID id) {
        ServiceEntity entity = serviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Serviço", id));
        entity.setActive(true);
        serviceRepository.save(entity);
        log.info("Serviço reativado com id: {}", id);
    }
}
