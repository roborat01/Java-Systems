import java.util.ArrayList;
import java.util.List;

public class TaskTags {
    public static void main(String[] args) {
        List<String> editable = new ArrayList<>(List.of("java"));
        TaskView view = new TaskView("Review Java", editable);
        editable.add("frontend");

        System.out.println(editable);
        System.out.println(view.tags());
    }

    record TaskView(String title, List<String> tags) {
        TaskView {
            tags = List.copyOf(tags);
        }
    }
}
