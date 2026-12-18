import java.util.HashMap;
import java.util.Map;

public class ImmutableProductKey {
    record ProductKey(String sku) {}

    public static void main(String[] args) {
        Map<ProductKey, Integer> quantities = new HashMap<>();
        quantities.put(new ProductKey("LAMP"), 4);
        quantities.put(new ProductKey("LAMP"), 9);
        System.out.println("Rows: " + quantities.size());
        System.out.println("Updated quantity: " + quantities.get(new ProductKey("LAMP")));
    }
}
