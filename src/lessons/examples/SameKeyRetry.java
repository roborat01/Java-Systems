import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

public class SameKeyRetry {
    public static void main(String[] args) {
        Map<UUID, Integer> bookings = new HashMap<>();
        UUID requestKey = UUID.randomUUID();

        int original = bookings.computeIfAbsent(requestKey, key -> bookings.size() + 1);
        int retry = bookings.computeIfAbsent(requestKey, key -> bookings.size() + 1);
        System.out.println("Same booking: " + (original == retry));
        System.out.println("Stored bookings: " + bookings.size());
    }
}
