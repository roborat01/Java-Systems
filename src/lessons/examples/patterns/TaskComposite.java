import java.util.List;

public class TaskComposite {
    interface WorkItem {
        int minutes();
    }

    record Task(int minutes) implements WorkItem {}

    record TaskGroup(List<WorkItem> items) implements WorkItem {
        public int minutes() {
            return items.stream().mapToInt(WorkItem::minutes).sum();
        }
    }

    public static void main(String[] args) {
        WorkItem project = new TaskGroup(List.of(
                new Task(15),
                new TaskGroup(List.of(new Task(10), new Task(20)))));
        System.out.println("Total minutes: " + project.minutes());
    }
}
