import java.util.Comparator;
import java.util.List;

public class TaskSortStrategy {
    record Task(String title, int minutes) {}

    static void showFirst(List<Task> tasks, Comparator<Task> strategy) {
        Task first = tasks.stream().min(strategy).orElseThrow();
        System.out.println(first.title());
    }

    public static void main(String[] args) {
        List<Task> tasks = List.of(
                new Task("Build sample", 30),
                new Task("Review notes", 10));
        showFirst(tasks, Comparator.comparing(Task::title));
        showFirst(tasks, Comparator.comparingInt(Task::minutes));
    }
}
