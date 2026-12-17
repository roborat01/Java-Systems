public class Greet {
    public static void main(String[] args) {
        if (args.length == 0) {
            System.out.println("Usage: java Greet <name>");
            return;
        }

        System.out.println("Hello, " + args[0] + "!");
    }
}
