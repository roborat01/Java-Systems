import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Optional;

public class OptionalOrThrow {
    static int quantity(Map<String, Integer> stock, String sku) {
        return Optional.ofNullable(stock.get(sku))
                .orElseThrow(() -> new NoSuchElementException("Unknown SKU: " + sku));
    }

    public static void main(String[] args) {
        var stock = Map.of("LAMP", 0);
        System.out.println("LAMP stock: " + quantity(stock, "LAMP"));
        try {
            quantity(stock, "HUB");
        } catch (NoSuchElementException error) {
            System.out.println(error.getMessage());
        }
    }
}
