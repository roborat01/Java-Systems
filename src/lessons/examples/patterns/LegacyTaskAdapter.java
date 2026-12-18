public class LegacyTaskAdapter {
    interface TaskReader {
        String title();
    }

    static class OldTaskService {
        String readTaskLabel() { return "Review Java"; }
    }

    record TaskAdapter(OldTaskService legacy) implements TaskReader {
        public String title() { return legacy.readTaskLabel(); }
    }

    public static void main(String[] args) {
        TaskReader reader = new TaskAdapter(new OldTaskService());
        System.out.println(reader.title());
    }
}
