public class LoggingDecorator {
    interface TaskReader {
        String title();
    }

    record LoggingReader(TaskReader delegate) implements TaskReader {
        public String title() {
            System.out.println("Reading task");
            return delegate.title();
        }
    }

    public static void main(String[] args) {
        TaskReader reader = new LoggingReader(() -> "Review Java");
        System.out.println(reader.title());
    }
}
