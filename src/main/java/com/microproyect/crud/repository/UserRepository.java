package com.microproyect.crud.repository;

import com.microproyect.crud.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Page<User> findByNameContainingIgnoreCaseOrGmailContainingIgnoreCase(
            String name, String gmail, Pageable pageable);

    boolean existsByGmailIgnoreCase(String gmail);

    boolean existsByGmailIgnoreCaseAndIdNot(String gmail, Long id);
}
