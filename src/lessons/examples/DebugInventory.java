public class DebugInventory {
    static int remaining(int quantity, int requested) {
        int result = quantity - requested;
        if (result < 0) {
            throw new IllegalArgumentException("Requested more than is in stock.");
        }
        return result;
    }

    public static void main(String[] args) {
        int requested = args.length == 0 ? 3 : Integer.parseInt(args[0]);
        System.out.println("Remaining: " + remaining(7, requested));
    }
}
