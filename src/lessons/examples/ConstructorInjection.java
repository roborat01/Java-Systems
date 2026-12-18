public class ConstructorInjection {
    public static void main(String[] args) {
        TaskReader sample = () -> "Review Java";
        TaskPage page = new TaskPage(sample);
        System.out.println(page.heading());
        System.out.println(new TaskPage(() -> "Check the database").heading());
    }

    interface TaskReader {
        String firstTitle();
    }

    record TaskPage(TaskReader reader) {
        String heading() {
            return "Next task: " + reader.firstTitle();
        }
    }
}
