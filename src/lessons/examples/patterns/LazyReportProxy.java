public class LazyReportProxy {
    interface Report {
        String render();
    }

    static class BookingReport implements Report {
        BookingReport() { System.out.println("Loading booking report"); }

        public String render() { return "Bookings: 2"; }
    }

    static class LazyReport implements Report {
        private Report delegate;

        public String render() {
            if (delegate == null) {
                delegate = new BookingReport();
            }
            return delegate.render();
        }
    }

    public static void main(String[] args) {
        Report report = new LazyReport();
        System.out.println("Report requested");
        System.out.println(report.render());
        System.out.println(report.render());
    }
}
