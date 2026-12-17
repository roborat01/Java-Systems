public class TaskStatus {
    public static void main(String[] args) {
        String status = "in-progress";

        String label = switch (status) {
            case "open" -> "To do";
            case "in-progress" -> "In progress";
            case "done" -> "Complete";
            default -> "Unknown status";
        };

        if (!status.equals("done")) {
            System.out.println("Keep this task visible.");
        }
        System.out.println(label);
    }
}
