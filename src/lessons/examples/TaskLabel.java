public class TaskLabel {
    public static void main(String[] args) {
        String title = "Review Java";
        System.out.println(label(7, title));
        System.out.println(title);
    }

    static String label(int id, String title) {
        String prefix = "#" + id + " ";
        return prefix + title;
    }
}
