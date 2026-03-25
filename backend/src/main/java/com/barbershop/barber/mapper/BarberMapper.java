package com.barbershop.barber.mapper;

import com.barbershop.barber.dto.BarberRequest;
import com.barbershop.barber.dto.BarberResponse;
import com.barbershop.barber.dto.BarberSummary;
import com.barbershop.barber.entity.Barber;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface BarberMapper {

    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "userName", source = "user.name")
    @Mapping(target = "userEmail", source = "user.email")
    BarberResponse toResponse(Barber barber);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "active", ignore = true)
    Barber toEntity(BarberRequest request);

    List<BarberResponse> toResponseList(List<Barber> barbers);

    @Mapping(target = "name", source = "user.name")
    BarberSummary toSummary(Barber barber);

    List<BarberSummary> toSummaryList(List<Barber> barbers);
}
