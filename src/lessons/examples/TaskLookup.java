import java.util.Map;
import java.util.Set;

public class TaskLookup {
    public static void main(String[] args) {
        Map<Integer, String> titles = Map.of(7, "Review Java", 8, "Practice methods");
        Set<Integer> completedIds = Set.of(8);

        int id = 7;
        System.out.println(titles.getOrDefault(id, "Unknown task"));
        System.out.println("Complete: " + completedIds.contains(id));
    }
}
