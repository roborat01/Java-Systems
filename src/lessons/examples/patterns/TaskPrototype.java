import java.util.ArrayList;
import java.util.List;

public class TaskPrototype {
    record Task(String title, List<String> labels) {
        Task copyAs(String title) {
            return new Task(title, new ArrayList<>(labels));
        }
    }

    public static void main(String[] args) {
        Task template = new Task("Weekly review", new ArrayList<>(List.of("review")));
        Task copy = template.copyAs("Friday review");
        copy.labels().add("urgent");

        System.out.println(template.labels());
        System.out.println(copy.labels());
    }
}
