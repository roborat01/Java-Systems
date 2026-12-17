package dev.javasystems.taskspring;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tasks")
class TaskEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "owner_username", nullable = false, length = 32)
    private String owner;

    @Column(nullable = false, columnDefinition = "text")
    private String title;

    @Column(nullable = false)
    private boolean complete;

    protected TaskEntity() {
    }

    TaskEntity(String owner, String title) {
        this.owner = owner;
        this.title = title;
    }

    void markComplete() {
        complete = true;
    }

    Task response() {
        return new Task(id, title, complete);
    }
}
