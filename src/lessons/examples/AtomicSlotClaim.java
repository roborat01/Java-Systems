import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

public class AtomicSlotClaim {
    public static void main(String[] args) throws Exception {
        var booked = new AtomicBoolean();

        try (var callers = Executors.newFixedThreadPool(2)) {
            var first = callers.submit(() -> booked.compareAndSet(false, true));
            var second = callers.submit(() -> booked.compareAndSet(false, true));
            int winners = (first.get() ? 1 : 0) + (second.get() ? 1 : 0);
            System.out.println("Winning requests: " + winners);
        }
    }
}
