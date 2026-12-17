package dev.javasystems.taskspring;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;

@Service
final class TaskService {
    private final LinkedHashMap<Integer, Task> tasks = new LinkedHashMap<>();
    private long nextId = 1;

    synchronized List<Task> list() {
        return List.copyOf(tasks.reversed().values());
    }

    synchronized Task add(String title) {
        int id = Math.toIntExact(nextId);
        Task task = new Task(id, title, false);
        tasks.put(id, task);
        nextId++;
        return task;
    }

    synchronized Task complete(int id) {
        Task task = tasks.get(id);
        if (task == null) {
            throw new TaskApiError(HttpStatus.NOT_FOUND, "TASK_NOT_FOUND", "Task not found.");
        }

        Task completed = new Task(id, task.title(), true);
        tasks.put(id, completed);
        return completed;
    }
}
