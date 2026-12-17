public class TaskViews {
    public static void main(String[] args) {
        TaskView before = new TaskView(7, "Review Java", false);
        TaskView after = new TaskView(before.id(), before.title(), true);

        System.out.println(before.title());
        System.out.println("Before: " + before.complete());
        System.out.println("After: " + after.complete());
        System.out.println(after.equals(new TaskView(7, "Review Java", true)));
    }

    record TaskView(int id, String title, boolean complete) {}
}
