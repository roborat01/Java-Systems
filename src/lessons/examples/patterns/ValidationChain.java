import java.util.function.Function;

public class ValidationChain {
    record Check(Function<String, String> validate, Check next) {
        String handle(String title) {
            String error = validate.apply(title);
            if (error != null) return error;
            return next == null ? "Accepted" : next.handle(title);
        }
    }

    public static void main(String[] args) {
        Check length = new Check(title -> title.length() > 20 ? "Too long" : null, null);
        Check required = new Check(title -> title.isBlank() ? "Title required" : null, length);
        System.out.println(required.handle(""));
        System.out.println(required.handle("Review Java"));
    }
}
