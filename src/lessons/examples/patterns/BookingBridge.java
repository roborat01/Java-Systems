public class BookingBridge {
    interface Channel {
        void send(String text);
    }

    interface Message {
        void confirmed();
    }

    record StandardMessage(Channel channel) implements Message {
        public void confirmed() { channel.send("Booking confirmed"); }
    }

    record PriorityMessage(Channel channel) implements Message {
        public void confirmed() { channel.send("Priority: booking confirmed"); }
    }

    public static void main(String[] args) {
        Channel email = text -> System.out.println("Email: " + text);
        Channel sms = text -> System.out.println("SMS: " + text);

        new StandardMessage(email).confirmed();
        new PriorityMessage(email).confirmed();
        new PriorityMessage(sms).confirmed();
    }
}
