package com.barbershop.client.mapper;

import com.barbershop.client.dto.ClientRequest;
import com.barbershop.client.dto.ClientResponse;
import com.barbershop.client.dto.ClientSummary;
import com.barbershop.client.entity.Client;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ClientMapper {

    @Mapping(target = "updatedAt", ignore = true)
    ClientResponse toResponse(Client client);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    Client toEntity(ClientRequest request);

    List<ClientResponse> toResponseList(List<Client> clients);

    ClientSummary toSummary(Client client);

    List<ClientSummary> toSummaryList(List<Client> clients);
}
