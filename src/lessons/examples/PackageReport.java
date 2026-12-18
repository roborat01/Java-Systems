package lessons.reporting;

import lessons.inventory.PackagedProduct;

public class PackageReport {
    public static void main(String[] args) {
        var product = new PackagedProduct("LAMP", 4);
        System.out.println(product.sku() + " low stock: " + product.lowStock());
    }
}
