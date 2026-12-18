import java.util.List;
import java.util.Optional;
import java.util.function.Predicate;

public class GenericSelection {
    static <T> Optional<T> firstMatching(List<T> items, Predicate<? super T> accepts) {
        for (T item : items) {
            if (accepts.test(item)) return Optional.of(item);
        }
        return Optional.empty();
    }

    public static void main(String[] args) {
        System.out.println(firstMatching(List.of(12, 3, 0), units -> units < 5).orElseThrow());
        System.out.println(firstMatching(List.of("LAMP", "HUB"), sku -> sku.startsWith("H")).orElseThrow());
    }
}
