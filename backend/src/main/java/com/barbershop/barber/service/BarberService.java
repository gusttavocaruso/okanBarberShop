package com.barbershop.barber.service;

import com.barbershop.auth.entity.User;
import com.barbershop.auth.repository.UserRepository;
import com.barbershop.barber.dto.BarberRequest;
import com.barbershop.barber.dto.BarberResponse;
import com.barbershop.barber.dto.BarberSummary;
import com.barbershop.barber.entity.Barber;
import com.barbershop.barber.mapper.BarberMapper;
import com.barbershop.barber.repository.BarberRepository;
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
public class BarberService {

    private final BarberRepository barberRepository;
    private final UserRepository userRepository;
    private final BarberMapper barberMapper;

    @Transactional
    public BarberResponse createBarber(BarberRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário", request.getUserId()));

        if (barberRepository.existsByUserId(request.getUserId())) {
            throw new BusinessException("Este usuário já está vinculado a um barbeiro");
        }

        Barber barber = barberMapper.toEntity(request);
        barber.setUser(user);
        barber.setActive(true);

        Barber saved = barberRepository.save(barber);
        log.info("Barbeiro criado com id: {}", saved.getId());
        return barberMapper.toResponse(saved);
    }

    @Transactional
    public BarberResponse updateBarber(UUID id, BarberRequest request) {
        Barber barber = barberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Barbeiro", id));

        barber.setPhone(request.getPhone());
        barber.setSpecialties(request.getSpecialties());
        barber.setCommissionRate(request.getCommissionRate());

        Barber saved = barberRepository.save(barber);
        log.info("Barbeiro atualizado com id: {}", saved.getId());
        return barberMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public BarberResponse getBarberById(UUID id) {
        Barber barber = barberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Barbeiro", id));
        return barberMapper.toResponse(barber);
    }

    @Transactional(readOnly = true)
    public Page<BarberResponse> getAllBarbers(Pageable pageable) {
        return barberRepository.findAll(pageable)
                .map(barberMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public List<BarberSummary> getActiveBarbers() {
        List<Barber> activeBarbers = barberRepository.findByActiveTrue();
        return barberMapper.toSummaryList(activeBarbers);
    }

    @Transactional
    public void deactivateBarber(UUID id) {
        Barber barber = barberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Barbeiro", id));
        barber.setActive(false);
        barberRepository.save(barber);
        log.info("Barbeiro desativado com id: {}", id);
    }

    @Transactional
    public void activateBarber(UUID id) {
        Barber barber = barberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Barbeiro", id));
        barber.setActive(true);
        barberRepository.save(barber);
        log.info("Barbeiro reativado com id: {}", id);
    }
}
