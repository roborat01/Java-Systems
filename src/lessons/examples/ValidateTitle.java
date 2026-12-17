public class ValidateTitle {
    public static void main(String[] args) {
        try {
            System.out.println(normalizeTitle("  "));
        } catch (IllegalArgumentException exception) {
            System.out.println(exception.getMessage());
        }
    }

    static String normalizeTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("A task title is required.");
        }
        return title.strip();
    }
}
