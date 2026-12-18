import java.util.ArrayDeque;
import java.util.Queue;

public class BookingCommand {
    interface Command {
        void execute();
    }

    record SendConfirmation(String slot) implements Command {
        public void execute() {
            System.out.println("Confirm " + slot);
        }
    }

    public static void main(String[] args) {
        Queue<Command> jobs = new ArrayDeque<>();
        jobs.add(new SendConfirmation("10:00"));
        jobs.add(new SendConfirmation("11:00"));
        while (!jobs.isEmpty()) {
            jobs.remove().execute();
        }
    }
}
