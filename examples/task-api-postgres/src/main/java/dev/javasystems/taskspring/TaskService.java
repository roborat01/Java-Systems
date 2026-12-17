package dev.javasystems.taskspring;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
class TaskService {
    private final TaskRepository tasks;

    TaskService(TaskRepository tasks) {
        this.tasks = tasks;
    }

    @Transactional(readOnly = true)
    List<Task> list(String owner) {
        return tasks.findByOwnerOrderByIdDesc(owner).stream().map(TaskEntity::response).toList();
    }

    @Transactional
    Task add(String owner, String title) {
        return tasks.save(new TaskEntity(owner, title)).response();
    }

    @Transactional
    Task complete(String owner, int id) {
        TaskEntity task = tasks.findByIdAndOwner(id, owner)
                .orElseThrow(() -> new TaskApiError(HttpStatus.NOT_FOUND, "TASK_NOT_FOUND", "Task not found."));
        task.markComplete();
        return task.response();
    }
}
