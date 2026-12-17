package dev.javasystems.taskspring;

import org.springframework.data.repository.Repository;

import java.util.List;
import java.util.Optional;

interface TaskRepository extends Repository<TaskEntity, Integer> {
    List<TaskEntity> findByOwnerOrderByIdDesc(String owner);

    Optional<TaskEntity> findByIdAndOwner(int id, String owner);

    TaskEntity save(TaskEntity task);
}
