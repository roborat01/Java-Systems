import java.util.Comparator;
import java.util.List;

public class InventoryStreams {
    record Product(String sku, int quantity) {}

    public static void main(String[] args) {
        var products = List.of(new Product("LAMP", 4), new Product("HUB", 8), new Product("BOOK", 0));
        var lowStock = products.stream()
                .filter(product -> product.quantity() <= 5)
                .sorted(Comparator.comparingInt(Product::quantity))
                .map(Product::sku)
                .toList();
        int total = products.stream().mapToInt(Product::quantity).sum();

        System.out.println("Low stock: " + lowStock);
        System.out.println("Total units: " + total);
    }
}
