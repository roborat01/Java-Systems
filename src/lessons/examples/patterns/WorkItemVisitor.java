import java.util.List;

public class WorkItemVisitor {
    interface WorkItem {
        void accept(Visitor visitor);
    }

    interface Visitor {
        void visit(Task task);
        void visit(Booking booking);
    }

    record Task(String title) implements WorkItem {
        public void accept(Visitor visitor) { visitor.visit(this); }
    }

    record Booking(String slot) implements WorkItem {
        public void accept(Visitor visitor) { visitor.visit(this); }
    }

    static class Summary implements Visitor {
        public void visit(Task task) { System.out.println("Task: " + task.title()); }
        public void visit(Booking booking) { System.out.println("Booking: " + booking.slot()); }
    }

    public static void main(String[] args) {
        List<WorkItem> items = List.of(new Task("Review Java"), new Booking("10:00"));
        Visitor summary = new Summary();
        items.forEach(item -> item.accept(summary));
    }
}
