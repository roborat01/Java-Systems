import java.util.HashSet;
import java.util.List;

public class ProductEquality {
    record ProductKey(String sku) {}

    public static void main(String[] args) {
        var first = new ProductKey("LAMP");
        var second = new ProductKey("LAMP");
        System.out.println("Same reference: " + (first == second));
        System.out.println("Equal values: " + first.equals(second));
        System.out.println("Equal hashes: " + (first.hashCode() == second.hashCode()));
        System.out.println("Unique keys: " + new HashSet<>(List.of(first, second)).size());
    }
}
