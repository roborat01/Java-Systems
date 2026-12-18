package lessons.inventory;

public record PackagedProduct(String sku, int quantity) {
    public boolean lowStock() {
        return quantity <= threshold();
    }

    int threshold() {
        return 5;
    }
}
