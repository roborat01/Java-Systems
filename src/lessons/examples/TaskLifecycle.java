public class TaskLifecycle {
    public static void main(String[] args) {
        Task task = new Task();
        System.out.println("Complete: " + task.isComplete());

        task.markComplete();
        System.out.println("Complete: " + task.isComplete());
    }

    static final class Task {
        private boolean complete;

        void markComplete() {
            complete = true;
        }

        boolean isComplete() {
            return complete;
        }
    }
}
