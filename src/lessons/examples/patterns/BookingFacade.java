public class BookingFacade {
    static class Calendar {
        void reserve(String slot) { System.out.println("Reserved " + slot); }
    }

    static class Confirmations {
        void queue(String slot) { System.out.println("Queued confirmation for " + slot); }
    }

    record Booking(Calendar calendar, Confirmations confirmations) {
        void reserve(String slot) {
            calendar.reserve(slot);
            confirmations.queue(slot);
        }
    }

    public static void main(String[] args) {
        Booking booking = new Booking(new Calendar(), new Confirmations());
        booking.reserve("10:00");
    }
}
