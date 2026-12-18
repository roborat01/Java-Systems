import java.util.Map;
import java.util.Optional;

public class OptionalInventory {
    record Product(String sku, String name) {}

    static Optional<Product> lookup(Map<String, Product> products, String sku) {
        return Optional.ofNullable(products.get(sku));
    }

    public static void main(String[] args) {
        var products = Map.of("LAMP", new Product("LAMP", "Desk lamp"));
        for (String sku : new String[]{"LAMP", "HUB"}) {
            String name = lookup(products, sku).map(Product::name).orElse("Product missing");
            System.out.println(sku + ": " + name);
        }
    }
}
