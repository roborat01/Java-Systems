public class TaskReaderFactory {
    public static void main(String[] args) {
        System.out.println(create("mock").firstTitle());
        System.out.println(create("demo").firstTitle());
    }

    interface TaskReader {
        String firstTitle();
    }

    static TaskReader create(String source) {
        return switch (source) {
            case "mock" -> () -> "Sample task";
            case "demo" -> () -> "Review Java";
            default -> throw new IllegalArgumentException("Unknown source: " + source);
        };
    }
}
