public class RemainingTasks {
    public static void main(String[] args) {
        int remaining = countRemaining(5, 2);
        System.out.println("Remaining: " + remaining);
        System.out.println("All done: " + allDone(remaining));
    }

    static int countRemaining(int total, int completed) {
        return total - completed;
    }

    static boolean allDone(int remaining) {
        return remaining == 0;
    }
}
