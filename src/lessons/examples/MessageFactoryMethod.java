public class MessageFactoryMethod {
    public static void main(String[] args) {
        System.out.println(new BookingPage().render());
        System.out.println(new TaskPage().render());
    }

    interface Message {
        String text();
    }

    abstract static class Page {
        protected abstract Message createMessage();

        final String render() {
            return "Page: " + createMessage().text();
        }
    }

    static final class BookingPage extends Page {
        protected Message createMessage() {
            return () -> "Booking confirmed";
        }
    }

    static final class TaskPage extends Page {
        protected Message createMessage() {
            return () -> "Task complete";
        }
    }
}
