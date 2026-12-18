import java.util.HashMap;
import java.util.Map;

public class SharedTaskLabel {
    record LabelStyle(String color, String icon) {}
    record Task(String title, LabelStyle style) {}

    public static void main(String[] args) {
        Map<String, LabelStyle> styles = new HashMap<>();
        LabelStyle first = styles.computeIfAbsent("review", name -> new LabelStyle("navy", "book"));
        LabelStyle second = styles.computeIfAbsent("review", name -> new LabelStyle("navy", "book"));

        Task read = new Task("Read about Flyweight", first);
        Task practice = new Task("Practice Java", second);

        System.out.println(read.title() + " / " + practice.title());
        System.out.println("Same style object: " + (read.style() == practice.style()));
    }
}
