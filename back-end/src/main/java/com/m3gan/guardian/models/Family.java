package com.m3gan.guardian.models;

import jakarta.persistence.*;

@Entity
@Table(name = "families")
public class Family {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // The family that visitors see without an account
    private boolean demo;

    public Integer getId() {
        return id;
    }

    public boolean isDemo() {
        return demo;
    }
}
