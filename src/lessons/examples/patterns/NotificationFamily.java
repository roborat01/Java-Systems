public class NotificationFamily {
    interface Message {
        String text();
    }

    interface Receipt {
        String text();
    }

    interface NotificationFactory {
        Message message(String title);
        Receipt receipt();
    }

    static class EmailFactory implements NotificationFactory {
        public Message message(String title) { return () -> "Email: " + title; }
        public Receipt receipt() { return () -> "Email receipt"; }
    }

    static class SmsFactory implements NotificationFactory {
        public Message message(String title) { return () -> "SMS: " + title; }
        public Receipt receipt() { return () -> "SMS delivery report"; }
    }

    static void send(NotificationFactory factory) {
        System.out.println(factory.message("Studio booked").text());
        System.out.println(factory.receipt().text());
    }

    public static void main(String[] args) {
        send(new EmailFactory());
        send(new SmsFactory());
    }
}
