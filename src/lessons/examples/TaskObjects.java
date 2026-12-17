public class TaskObjects {
    public static void main(String[] args) {
        Task first = new Task("Review Java");
        Task second = new Task("Read about methods");

        System.out.println(first.title());
        System.out.println(second.title());
    }

    static final class Task {
        private final String title;

        Task(String title) {
            this.title = title;
        }

        String title() {
            return title;
        }
    }
}
