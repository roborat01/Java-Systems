public class ReadTaskId {
    public static void main(String[] args) {
        String input = "seven";

        try {
            int id = Integer.parseInt(input);
            System.out.println("Task ID: " + id);
        } catch (NumberFormatException exception) {
            System.out.println("Enter a whole number for the task ID.");
        }
    }
}
