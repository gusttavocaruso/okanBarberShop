package com.barbershop.client.controller;

import com.barbershop.client.dto.ClientRequest;
import com.barbershop.client.dto.ClientResponse;
import com.barbershop.client.dto.ClientSummary;
import com.barbershop.client.service.ClientService;
import com.barbershop.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/clients")
@RequiredArgsConstructor
public class ClientController {

    private final ClientService clientService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<ClientResponse>>> getAllClients(Pageable pageable) {
        Page<ClientResponse> clients = clientService.getAllClients(pageable);
        return ResponseEntity.ok(ApiResponse.ok(clients));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ClientSummary>>> searchClients(@RequestParam("q") String query) {
        List<ClientSummary> clients = clientService.searchClients(query);
        return ResponseEntity.ok(ApiResponse.ok(clients));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ClientResponse>> getClientById(@PathVariable UUID id) {
        ClientResponse client = clientService.getClientById(id);
        return ResponseEntity.ok(ApiResponse.ok(client));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ClientResponse>> createClient(@Valid @RequestBody ClientRequest request) {
        ClientResponse client = clientService.createClient(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Cliente criado com sucesso", client));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ClientResponse>> updateClient(
            @PathVariable UUID id,
            @Valid @RequestBody ClientRequest request) {
        ClientResponse client = clientService.updateClient(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Cliente atualizado com sucesso", client));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteClient(@PathVariable UUID id) {
        clientService.deleteClient(id);
        return ResponseEntity.ok(ApiResponse.ok("Cliente deletado com sucesso", null));
    }
}
