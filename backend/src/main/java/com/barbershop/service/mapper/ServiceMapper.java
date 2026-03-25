package com.barbershop.service.mapper;

import com.barbershop.service.dto.ServiceRequest;
import com.barbershop.service.dto.ServiceResponse;
import com.barbershop.service.dto.ServiceSummary;
import com.barbershop.service.entity.ServiceEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ServiceMapper {

    ServiceResponse toResponse(ServiceEntity service);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "active", constant = "true")
    ServiceEntity toEntity(ServiceRequest request);

    List<ServiceResponse> toResponseList(List<ServiceEntity> services);

    ServiceSummary toSummary(ServiceEntity service);
}
