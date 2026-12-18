public class BookingState {
    interface State {
        State confirm();
    }

    static class Pending implements State {
        public State confirm() {
            System.out.println("Booking confirmed");
            return new Confirmed();
        }
    }

    static class Confirmed implements State {
        public State confirm() {
            System.out.println("Already confirmed");
            return this;
        }
    }

    static class Booking {
        private State state = new Pending();

        void confirm() {
            state = state.confirm();
        }
    }

    public static void main(String[] args) {
        Booking booking = new Booking();
        booking.confirm();
        booking.confirm();
    }
}
