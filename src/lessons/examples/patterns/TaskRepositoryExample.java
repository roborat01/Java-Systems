import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

public class TaskRepositoryExample {
    record Task(int id, String title) {}

    interface Tasks {
        void save(Task task);
        Optional<Task> find(int id);
    }

    static class InMemoryTasks implements Tasks {
        private final Map<Integer, Task> tasks = new HashMap<>();

        public void save(Task task) { tasks.put(task.id(), task); }
        public Optional<Task> find(int id) { return Optional.ofNullable(tasks.get(id)); }
    }

    record TaskService(Tasks tasks) {
        String title(int id) {
            return tasks.find(id).map(Task::title).orElse("Task not found");
        }
    }

    public static void main(String[] args) {
        Tasks tasks = new InMemoryTasks();
        tasks.save(new Task(1, "Review Java"));
        TaskService service = new TaskService(tasks);
        System.out.println(service.title(1));
        System.out.println(service.title(2));
    }
}
