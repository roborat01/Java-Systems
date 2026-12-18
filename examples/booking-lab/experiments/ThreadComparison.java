import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class ThreadComparison {
    private static final int JOBS = 160;
    private static final Duration WAIT = Duration.ofMillis(75);

    public static void main(String[] args) throws Exception {
        measure(false, 16);
        measure(true, 16);

        long[] platform = new long[3];
        long[] virtual = new long[3];
        for (int trial = 0; trial < platform.length; trial++) {
            platform[trial] = measure(false, JOBS);
            virtual[trial] = measure(true, JOBS);
        }
        Arrays.sort(platform);
        Arrays.sort(virtual);

        System.out.printf("%d jobs, %d ms simulated I/O wait each%n", JOBS, WAIT.toMillis());
        System.out.printf("Fixed pool (16 platform threads), median: %d ms%n", platform[1]);
        System.out.printf("Virtual thread per job, median: %d ms%n", virtual[1]);
    }

    private static long measure(boolean useVirtual, int jobs) throws Exception {
        long started = System.nanoTime();
        try (ExecutorService executor = useVirtual
                ? Executors.newVirtualThreadPerTaskExecutor() : Executors.newFixedThreadPool(16)) {
            var done = new ArrayList<Future<Void>>();
            for (int i = 0; i < jobs; i++) {
                done.add(executor.submit(() -> {
                    Thread.sleep(WAIT);
                    return null;
                }));
            }
            for (Future<Void> job : done) {
                job.get();
            }
        }
        return Duration.ofNanos(System.nanoTime() - started).toMillis();
    }
}
