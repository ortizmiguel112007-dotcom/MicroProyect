package com.microproyect.crud.service;

import com.microproyect.crud.model.User;
import com.microproyect.crud.repository.UserRepository;
import com.microproyect.crud.web.dto.PageResponse;
import com.microproyect.crud.web.dto.UserRequest;
import com.microproyect.crud.web.dto.UserResponse;
import java.util.Locale;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private static final int DEFAULT_PAGE_SIZE = 8;
    private static final int MAX_PAGE_SIZE = 100;

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public PageResponse<UserResponse> findAll(String search, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = size <= 0 ? DEFAULT_PAGE_SIZE : Math.min(size, MAX_PAGE_SIZE);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"));

        String term = search == null ? "" : search.trim();
        Page<User> result = term.isEmpty()
                ? repository.findAll(pageable)
                : repository.findByNameContainingIgnoreCaseOrGmailContainingIgnoreCase(term, term, pageable);

        return PageResponse.from(result.map(UserResponse::from));
    }

    @Transactional
    public UserResponse create(UserRequest request) {
        String gmail = normalizeGmail(request.gmail());
        if (repository.existsByGmailIgnoreCase(gmail)) {
            throw new EmailDuplicadoException(gmail);
        }
        if (request.password() == null || request.password().isBlank()) {
            throw new FieldValidationException(
                    Map.of("password", "La contrasena es obligatoria."));
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setGmail(gmail);
        user.setPassword(passwordEncoder.encode(request.password()));

        return UserResponse.from(repository.save(user));
    }

    @Transactional
    public UserResponse update(Long id, UserRequest request) {
        User user = repository.findById(id).orElseThrow(() -> new UserNotFoundException(id));
        String gmail = normalizeGmail(request.gmail());

        if (repository.existsByGmailIgnoreCaseAndIdNot(gmail, id)) {
            throw new EmailDuplicadoException(gmail);
        }

        user.setName(request.name().trim());
        user.setGmail(gmail);
        if (request.password() != null && !request.password().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.password()));
        }

        return UserResponse.from(repository.save(user));
    }

    @Transactional
    public void delete(Long id) {
        User user = repository.findById(id).orElseThrow(() -> new UserNotFoundException(id));
        repository.delete(user);
    }

    private String normalizeGmail(String gmail) {
        return gmail.trim().toLowerCase(Locale.ROOT);
    }
}
