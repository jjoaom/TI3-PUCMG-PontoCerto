package com.mercearia.pontocerto.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.mercearia.pontocerto.model.Customer;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    @Query("""
        SELECT c FROM Customer c
        LEFT JOIN FETCH c.enderecos e
        LEFT JOIN FETCH c.user u
        WHERE u.username = :username
    """)
    Optional<Customer> findByUserUsernameWithEnderecos(@Param("username") String username);
    Optional<Customer> findByName(String name);

    @Query("SELECT DISTINCT c FROM Customer c LEFT JOIN FETCH c.enderecos")
    List<Customer> findAllWithEnderecos();

    @Query("SELECT c FROM Customer c LEFT JOIN FETCH c.enderecos WHERE c.id = :id")
    Optional<Customer> findByIdWithEnderecos(@Param("id") Long id);

    @Query("SELECT c FROM Customer c LEFT JOIN FETCH c.enderecos WHERE c.cpf = :cpf")
    Optional<Customer> findByCpfWithEnderecos(@Param("cpf") String cpf);
}
