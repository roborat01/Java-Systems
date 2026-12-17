public class TaskReminders {
    public static void main(String[] args) {
        Reminder standard = new Reminder("Review Java");
        Reminder urgent = new UrgentReminder("Submit task");

        System.out.println(standard.message());
        System.out.println(urgent.message());
    }

    static class Reminder {
        private final String title;

        Reminder(String title) {
            this.title = title;
        }

        String message() {
            return "Reminder: " + title;
        }
    }

    static final class UrgentReminder extends Reminder {
        UrgentReminder(String title) {
            super(title);
        }

        @Override
        String message() {
            return "Urgent! " + super.message();
        }
    }
}
