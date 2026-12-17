public class TaskTitle {
    public static void main(String[] args) {
        String input = "  Review Java  ";
        String title = input.strip();

        System.out.println(title);
        System.out.println(title.equals("Review Java"));
    }
}
