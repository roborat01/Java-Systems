public class ReportTemplate {
    abstract static class Report {
        final void print() {
            System.out.println("Java Systems report");
            printBody();
            System.out.println("End of report");
        }

        abstract void printBody();
    }

    static class BookingReport extends Report {
        void printBody() { System.out.println("Bookings: 2"); }
    }

    static class TaskReport extends Report {
        void printBody() { System.out.println("Open tasks: 3"); }
    }

    public static void main(String[] args) {
        new BookingReport().print();
        new TaskReport().print();
    }
}
