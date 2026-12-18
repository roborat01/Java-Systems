package lessons.inventory;

public class InventoryPackageCheck {
    public static void main(String[] args) {
        var product = new PackagedProduct("LAMP", 4);
        System.out.println("Internal threshold: " + product.threshold());
    }
}
