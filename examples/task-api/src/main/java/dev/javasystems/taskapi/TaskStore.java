package dev.javasystems.taskapi;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Optional;

final class TaskStore {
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

    synchronized Optional<Task> complete(int id) {
        Task task = tasks.get(id);
        if (task == null) {
            return Optional.empty();
        }

        Task completed = new Task(id, task.title(), true);
        tasks.put(id, completed);
        return Optional.of(completed);
    }
}
