import java.util.ArrayList;
import java.util.List;

public class TaskSequence {
    public static void main(String[] args) {
        String[] starterTasks = {"Read about arrays", "Write a loop"};
        List<String> tasks = new ArrayList<>(List.of(starterTasks));
        tasks.add("Try a list");

        System.out.println(starterTasks.length);
        for (String task : tasks) {
            System.out.println(task);
        }
    }
}
