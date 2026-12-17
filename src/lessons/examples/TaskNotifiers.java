public class TaskNotifiers {
    public static void main(String[] args) {
        TaskCompletion completion = new TaskCompletion(new ConsoleNotifier());
        completion.notifyCompletion("Review Java");

        TaskCompletion logged = new TaskCompletion(new LogNotifier());
        logged.notifyCompletion("Review Java");
    }

    interface Notifier {
        void send(String title);
    }

    static final class ConsoleNotifier implements Notifier {
        public void send(String title) {
            System.out.println("Completed: " + title);
        }
    }

    static final class LogNotifier implements Notifier {
        public void send(String title) {
            System.out.println("LOG task_completed " + title);
        }
    }

    static final class TaskCompletion {
        private final Notifier notifier;

        TaskCompletion(Notifier notifier) {
            this.notifier = notifier;
        }

        void notifyCompletion(String title) {
            notifier.send(title);
        }
    }
}
