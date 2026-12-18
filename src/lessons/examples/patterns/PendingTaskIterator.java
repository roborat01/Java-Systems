import java.util.Iterator;
import java.util.List;

public class PendingTaskIterator {
    record Task(String title, boolean complete) {}

    record PendingTasks(List<Task> all) implements Iterable<Task> {
        public Iterator<Task> iterator() {
            return all.stream().filter(task -> !task.complete()).iterator();
        }
    }

    public static void main(String[] args) {
        var tasks = new PendingTasks(List.of(
                new Task("Install Java", true),
                new Task("Review interfaces", false),
                new Task("Try Iterator", false)));

        for (Task task : tasks) {
            System.out.println(task.title());
        }
    }
}
